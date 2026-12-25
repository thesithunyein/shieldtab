import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("ShieldTabEscrow", function () {
  async function deployFixture(initialZecHash?: string) {
    const [payer, contractor, refundTo, attacker] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("MockERC20");
    const token = await Token.deploy();
    await token.waitForDeployment();

    const Escrow = await ethers.getContractFactory("ShieldTabEscrow");
    const escrow = await Escrow.deploy();
    await escrow.waitForDeployment();

    const tokenAddress = await token.getAddress();
    const escrowAddress = await escrow.getAddress();
    const total = 1000n * 10n ** 6n;

    await token.mint(payer.address, total);
    await token.connect(payer).approve(escrowAddress, total);

    const now = await time.latest();
    const amounts = [300n * 10n ** 6n, 400n * 10n ** 6n, 300n * 10n ** 6n];
    const deadlines = [now + 3600, now + 7200, now + 10800];
    const zecHash = initialZecHash ?? ethers.id("zec-shielded-tx-demo");

    await escrow
      .connect(payer)
      .createEscrow(tokenAddress, contractor.address, refundTo.address, amounts, deadlines, zecHash);

    return { payer, contractor, refundTo, attacker, token, escrow, tokenAddress, escrowAddress, amounts, deadlines, zecHash };
  }

  describe("milestone releases", function () {
    it("releases milestone to contractor on payer approval", async function () {
      const { payer, contractor, escrow, token, amounts } = await deployFixture();
      await expect(escrow.connect(payer).approveAndRelease(1, 0))
        .to.emit(escrow, "MilestoneReleased")
        .withArgs(1, 0, contractor.address, amounts[0]);
      expect(await token.balanceOf(contractor.address)).to.equal(amounts[0]);
    });

    it("supports partial multi-milestone release while locking remainder", async function () {
      const { payer, contractor, escrow, token, amounts } = await deployFixture();
      await escrow.connect(payer).approveAndRelease(1, 0);
      await escrow.connect(payer).approveAndRelease(1, 1);

      expect(await token.balanceOf(contractor.address)).to.equal(amounts[0] + amounts[1]);
      expect(await token.balanceOf(await escrow.getAddress())).to.equal(amounts[2]);

      const data = await escrow.getEscrow(1);
      expect(data.milestones[0].released).to.equal(true);
      expect(data.milestones[1].released).to.equal(true);
      expect(data.milestones[2].released).to.equal(false);
    });

    it("releases all 3 uneven milestones accurately with zero dust left", async function () {
      const { payer, contractor, escrow, token, amounts } = await deployFixture();
      await escrow.connect(payer).approveAndRelease(1, 0);
      await escrow.connect(payer).approveAndRelease(1, 1);
      await escrow.connect(payer).approveAndRelease(1, 2);

      expect(await token.balanceOf(contractor.address)).to.equal(amounts[0] + amounts[1] + amounts[2]);
      expect(await token.balanceOf(await escrow.getAddress())).to.equal(0n);
    });

    it("blocks unauthorized release", async function () {
      const { attacker, escrow } = await deployFixture();
      await expect(escrow.connect(attacker).approveAndRelease(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "NotPayer"
      );
    });

    it("blocks double release", async function () {
      const { payer, escrow } = await deployFixture();
      await escrow.connect(payer).approveAndRelease(1, 0);
      await expect(escrow.connect(payer).approveAndRelease(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "AlreadySettled"
      );
    });

    it("blocks release after milestone was already refunded", async function () {
      const { payer, refundTo, escrow, deadlines } = await deployFixture();
      await time.increaseTo(deadlines[0] + 1);
      await escrow.connect(refundTo).refundMilestone(1, 0);
      await expect(escrow.connect(payer).approveAndRelease(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "AlreadySettled"
      );
    });
  });

  describe("permissionless refunds", function () {
    it("blocks refund before deadline", async function () {
      const { refundTo, escrow } = await deployFixture();
      await expect(escrow.connect(refundTo).refundMilestone(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "DeadlineNotReached"
      );
    });

    it("refunds to refundTo after deadline and blocks double refund", async function () {
      const { refundTo, escrow, token, amounts, deadlines } = await deployFixture();
      await time.increaseTo(deadlines[0] + 1);
      await expect(escrow.connect(refundTo).refundMilestone(1, 0))
        .to.emit(escrow, "MilestoneRefunded")
        .withArgs(1, 0, refundTo.address, amounts[0]);
      expect(await token.balanceOf(refundTo.address)).to.equal(amounts[0]);
      await expect(escrow.connect(refundTo).refundMilestone(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "AlreadySettled"
      );
    });

    it("allows an unrelated caller to trigger refund but always sends funds to refundTo", async function () {
      const { attacker, refundTo, escrow, token, amounts, deadlines } = await deployFixture();
      await time.increaseTo(deadlines[0] + 1);
      await escrow.connect(attacker).refundMilestone(1, 0);
      expect(await token.balanceOf(refundTo.address)).to.equal(amounts[0]);
      expect(await token.balanceOf(attacker.address)).to.equal(0n);
    });

    it("blocks refund on a milestone that was already released", async function () {
      const { payer, refundTo, escrow, deadlines } = await deployFixture();
      await escrow.connect(payer).approveAndRelease(1, 0);
      await time.increaseTo(deadlines[0] + 1);
      await expect(escrow.connect(refundTo).refundMilestone(1, 0)).to.be.revertedWithCustomError(
        escrow,
        "AlreadySettled"
      );
    });

    it("allows mixed lifecycle: release M1, refund M2 after expiry, keep M3 locked", async function () {
      const { payer, contractor, refundTo, escrow, token, amounts, deadlines } = await deployFixture();
      await escrow.connect(payer).approveAndRelease(1, 0);
      await time.increaseTo(deadlines[1] + 1);
      await escrow.connect(refundTo).refundMilestone(1, 1);

      expect(await token.balanceOf(contractor.address)).to.equal(amounts[0]);
      expect(await token.balanceOf(refundTo.address)).to.equal(amounts[1]);
      expect(await token.balanceOf(await escrow.getAddress())).to.equal(amounts[2]);
    });
  });

  describe("ZEC proof binding (attachZecProof)", function () {
    it("allows payer to attach ZEC proof once when initialized empty", async function () {
      const { payer, escrow } = await deployFixture(ethers.ZeroHash);
      const proof = ethers.id("cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8");

      await expect(escrow.connect(payer).attachZecProof(1, proof))
        .to.emit(escrow, "ZecProofAttached")
        .withArgs(1, proof);

      const data = await escrow.getEscrow(1);
      expect(data.zecFundingHash).to.equal(proof);
    });

    it("blocks non-payer from attaching ZEC proof", async function () {
      const { attacker, escrow } = await deployFixture(ethers.ZeroHash);
      const proof = ethers.id("unauthorized-zec-proof");
      await expect(escrow.connect(attacker).attachZecProof(1, proof)).to.be.revertedWithCustomError(
        escrow,
        "NotPayer"
      );
    });

    it("blocks overwriting an already attached ZEC proof", async function () {
      const { payer, escrow } = await deployFixture();
      const secondProof = ethers.id("different-zec-tx");
      await expect(escrow.connect(payer).attachZecProof(1, secondProof)).to.be.revertedWithCustomError(
        escrow,
        "ProofAlreadySet"
      );
    });
  });

  describe("validation & escrow creation guards", function () {
    it("rejects zero token, contractor, or refundTo addresses", async function () {
      const { payer, contractor, refundTo, escrow, tokenAddress, amounts, deadlines } = await deployFixture();
      await expect(
        escrow.connect(payer).createEscrow(ethers.ZeroAddress, contractor.address, refundTo.address, amounts, deadlines, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidAddress");
      await expect(
        escrow.connect(payer).createEscrow(tokenAddress, ethers.ZeroAddress, refundTo.address, amounts, deadlines, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidAddress");
      await expect(
        escrow.connect(payer).createEscrow(tokenAddress, contractor.address, ethers.ZeroAddress, amounts, deadlines, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidAddress");
    });

    it("rejects empty milestones or more than 3 milestones", async function () {
      const { payer, contractor, refundTo, escrow, tokenAddress, deadlines } = await deployFixture();
      const now = await time.latest();
      await expect(
        escrow.connect(payer).createEscrow(tokenAddress, contractor.address, refundTo.address, [], [], ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestones");
      await expect(
        escrow
          .connect(payer)
          .createEscrow(
            tokenAddress,
            contractor.address,
            refundTo.address,
            [1n, 1n, 1n, 1n],
            [now + 100, now + 200, now + 300, now + 400],
            ethers.ZeroHash
          )
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestones");
      await expect(
        escrow.connect(payer).createEscrow(tokenAddress, contractor.address, refundTo.address, [100n], deadlines, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestones");
    });

    it("rejects zero milestone amounts", async function () {
      const { payer, contractor, refundTo, escrow, tokenAddress, deadlines } = await deployFixture();
      await expect(
        escrow
          .connect(payer)
          .createEscrow(tokenAddress, contractor.address, refundTo.address, [0n, 100n, 100n], deadlines, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestones");
    });

    it("rejects past or current milestone deadlines", async function () {
      const { payer, contractor, refundTo, escrow, tokenAddress, amounts } = await deployFixture();
      const now = await time.latest();
      await expect(
        escrow
          .connect(payer)
          .createEscrow(tokenAddress, contractor.address, refundTo.address, amounts, [now, now + 1000, now + 2000], ethers.ZeroHash)
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestones");
    });

    it("increments nextEscrowId and isolates multiple escrows", async function () {
      const { payer, contractor, refundTo, escrow, token, tokenAddress, escrowAddress } = await deployFixture();
      const extra = 500n * 10n ** 6n;
      await token.mint(payer.address, extra);
      await token.connect(payer).approve(escrowAddress, extra);
      const now = await time.latest();

      await escrow
        .connect(payer)
        .createEscrow(tokenAddress, contractor.address, refundTo.address, [extra], [now + 5000], ethers.id("escrow-2"));

      expect(await escrow.nextEscrowId()).to.equal(3n);
      const e1 = await escrow.getEscrow(1);
      const e2 = await escrow.getEscrow(2);
      expect(e1.milestones.length).to.equal(3);
      expect(e2.milestones.length).to.equal(1);
      expect(e2.milestones[0].amount).to.equal(extra);
    });

    it("returns complete state from getEscrow including exact zecFundingHash", async function () {
      const { payer, contractor, refundTo, escrow, tokenAddress, amounts, zecHash } = await deployFixture();
      const data = await escrow.getEscrow(1);
      expect(data.payer).to.equal(payer.address);
      expect(data.contractor).to.equal(contractor.address);
      expect(data.refundTo).to.equal(refundTo.address);
      expect(data.token).to.equal(tokenAddress);
      expect(data.zecFundingHash).to.equal(zecHash);
      expect(data.milestones.length).to.equal(3);
      expect(data.milestones[0].amount).to.equal(amounts[0]);
      expect(data.milestones[1].amount).to.equal(amounts[1]);
      expect(data.milestones[2].amount).to.equal(amounts[2]);
    });

    it("emits EscrowCreated with exact indexed metadata", async function () {
      const { payer, contractor, refundTo, escrow, token, tokenAddress, escrowAddress } = await deployFixture();
      const amt = 250n * 10n ** 6n;
      await token.mint(payer.address, amt);
      await token.connect(payer).approve(escrowAddress, amt);
      const now = await time.latest();
      const hash = ethers.id("escrow-event-check");

      await expect(
        escrow.connect(payer).createEscrow(tokenAddress, contractor.address, refundTo.address, [amt], [now + 4000], hash)
      )
        .to.emit(escrow, "EscrowCreated")
        .withArgs(2, payer.address, contractor.address, refundTo.address, tokenAddress, amt, 1, hash);
    });

    it("keeps distinct escrows safe from cross-escrow release interference", async function () {
      const { payer, contractor, refundTo, escrow, token, tokenAddress, escrowAddress } = await deployFixture();
      const amt = 100n * 10n ** 6n;
      await token.mint(payer.address, amt);
      await token.connect(payer).approve(escrowAddress, amt);
      const now = await time.latest();

      await escrow.connect(payer).createEscrow(tokenAddress, contractor.address, refundTo.address, [amt], [now + 4000], ethers.id("e2"));
      await escrow.connect(payer).approveAndRelease(2, 0);

      const e1 = await escrow.getEscrow(1);
      const e2 = await escrow.getEscrow(2);
      expect(e1.milestones[0].released).to.equal(false);
      expect(e2.milestones[0].released).to.equal(true);
    });
  });
});

import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("ShieldTabEscrow", () => {
  async function deployFixture() {
    const [payer, contractor, refundTo, attacker] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("MockERC20");
    const token = await Token.deploy();
    const Escrow = await ethers.getContractFactory("ShieldTabEscrow");
    const escrow = await Escrow.deploy();

    await token.mint(payer.address, 1000n * 10n ** 6n);
    await token.connect(payer).approve(await escrow.getAddress(), 1000n * 10n ** 6n);

    const now = await time.latest();
    const amounts = [300n * 10n ** 6n, 400n * 10n ** 6n, 300n * 10n ** 6n];
    const deadlines = [now + 3600, now + 7200, now + 10800];
    const zecHash = ethers.id("zec-shielded-tx-demo");

    await escrow.connect(payer).createEscrow(
      await token.getAddress(),
      contractor.address,
      refundTo.address,
      amounts,
      deadlines,
      zecHash
    );

    return { payer, contractor, refundTo, attacker, token, escrow, amounts, deadlines };
  }

  it("releases milestone to contractor on payer approval", async () => {
    const { payer, contractor, token, escrow, amounts } = await deployFixture();
    await escrow.connect(payer).approveAndRelease(1, 0);
    expect(await token.balanceOf(contractor.address)).to.equal(amounts[0]);
  });

  it("blocks unauthorized release", async () => {
    const { attacker, escrow } = await deployFixture();
    await expect(escrow.connect(attacker).approveAndRelease(1, 0))
      .to.be.revertedWithCustomError(escrow, "NotPayer");
  });

  it("blocks double release", async () => {
    const { payer, escrow } = await deployFixture();
    await escrow.connect(payer).approveAndRelease(1, 0);
    await expect(escrow.connect(payer).approveAndRelease(1, 0))
      .to.be.revertedWithCustomError(escrow, "AlreadySettled");
  });

  it("blocks refund before deadline", async () => {
    const { escrow, refundTo } = await deployFixture();
    await expect(escrow.connect(refundTo).refundMilestone(1, 0))
      .to.be.revertedWithCustomError(escrow, "DeadlineNotReached");
  });

  it("refunds to refundTo after deadline and blocks double refund", async () => {
    const { escrow, refundTo, token, amounts, deadlines } = await deployFixture();
    await time.increaseTo(deadlines[0] + 1);
    await escrow.connect(refundTo).refundMilestone(1, 0);
    expect(await token.balanceOf(refundTo.address)).to.equal(amounts[0]);

    await expect(escrow.connect(refundTo).refundMilestone(1, 0))
      .to.be.revertedWithCustomError(escrow, "AlreadySettled");
  });
});

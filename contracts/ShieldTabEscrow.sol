// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20Minimal {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract ShieldTabEscrow {
    error NotPayer();
    error InvalidAddress();
    error InvalidMilestones();
    error AlreadySettled();
    error DeadlineNotReached();
    error TransferFailed();
    error ProofAlreadySet();

    struct Milestone {
        uint256 amount;
        uint64 deadline;
        bool released;
        bool refunded;
    }

    struct Escrow {
        address payer;
        address contractor;
        address refundTo;
        address token;
        bytes32 zecFundingHash;
        Milestone[] milestones;
    }

    uint256 public nextEscrowId = 1;
    mapping(uint256 => Escrow) private escrows;

    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed payer,
        address indexed contractor,
        address refundTo,
        address token,
        uint256 totalAmount,
        uint256 milestoneCount,
        bytes32 zecFundingHash
    );
    event ZecProofAttached(uint256 indexed escrowId, bytes32 zecFundingHash);
    event MilestoneReleased(uint256 indexed escrowId, uint256 indexed index, address contractor, uint256 amount);
    event MilestoneRefunded(uint256 indexed escrowId, uint256 indexed index, address refundTo, uint256 amount);

    function createEscrow(
        address token,
        address contractor,
        address refundTo,
        uint256[] calldata amounts,
        uint64[] calldata deadlines,
        bytes32 zecFundingHash
    ) external returns (uint256 escrowId) {
        if (token == address(0) || contractor == address(0) || refundTo == address(0)) revert InvalidAddress();
        if (amounts.length == 0 || amounts.length > 3 || amounts.length != deadlines.length) {
            revert InvalidMilestones();
        }

        escrowId = nextEscrowId++;
        Escrow storage e = escrows[escrowId];
        e.payer = msg.sender;
        e.contractor = contractor;
        e.refundTo = refundTo;
        e.token = token;
        e.zecFundingHash = zecFundingHash;

        uint256 total;
        for (uint256 i = 0; i < amounts.length; i++) {
            if (amounts[i] == 0 || deadlines[i] <= block.timestamp) revert InvalidMilestones();
            e.milestones.push(Milestone({
                amount: amounts[i],
                deadline: deadlines[i],
                released: false,
                refunded: false
            }));
            total += amounts[i];
        }

        if (!IERC20Minimal(token).transferFrom(msg.sender, address(this), total)) revert TransferFailed();

        emit EscrowCreated(escrowId, msg.sender, contractor, refundTo, token, total, amounts.length, zecFundingHash);
    }

    function attachZecProof(uint256 escrowId, bytes32 zecFundingHash) external {
        Escrow storage e = escrows[escrowId];
        if (msg.sender != e.payer) revert NotPayer();
        if (e.zecFundingHash != bytes32(0)) revert ProofAlreadySet();
        e.zecFundingHash = zecFundingHash;
        emit ZecProofAttached(escrowId, zecFundingHash);
    }

    function approveAndRelease(uint256 escrowId, uint256 index) external {
        Escrow storage e = escrows[escrowId];
        if (msg.sender != e.payer) revert NotPayer();

        Milestone storage m = e.milestones[index];
        if (m.released || m.refunded) revert AlreadySettled();

        m.released = true;
        if (!IERC20Minimal(e.token).transfer(e.contractor, m.amount)) revert TransferFailed();

        emit MilestoneReleased(escrowId, index, e.contractor, m.amount);
    }

    function refundMilestone(uint256 escrowId, uint256 index) external {
        Escrow storage e = escrows[escrowId];
        Milestone storage m = e.milestones[index];
        if (m.released || m.refunded) revert AlreadySettled();
        if (block.timestamp < m.deadline) revert DeadlineNotReached();

        m.refunded = true;
        if (!IERC20Minimal(e.token).transfer(e.refundTo, m.amount)) revert TransferFailed();

        emit MilestoneRefunded(escrowId, index, e.refundTo, m.amount);
    }

    function getEscrow(uint256 escrowId)
        external
        view
        returns (
            address payer,
            address contractor,
            address refundTo,
            address token,
            bytes32 zecFundingHash,
            Milestone[] memory milestones
        )
    {
        Escrow storage e = escrows[escrowId];
        return (e.payer, e.contractor, e.refundTo, e.token, e.zecFundingHash, e.milestones);
    }
}

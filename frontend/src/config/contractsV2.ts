export const ORION_PREDICTOR_CUP_V2_ADDRESS =
  (import.meta.env.VITE_ORION_PREDICTOR_CUP_V2_ADDRESS ||
    "0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D") as `0x${string}`;

export const ORION_PREDICTOR_CUP_V2_ABI = [
  // Events
  {
    type: "event",
    name: "MarketCreated",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "creator", type: "address" },
      { indexed: false, name: "question", type: "string" },
      { indexed: false, name: "sharePrice", type: "uint256" },
      { indexed: false, name: "lockTime", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "PositionPlaced",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "shares", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "PositionAdjusted",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "shares", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "VotesRevealed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: false, name: "yesShares", type: "uint256" },
      { indexed: false, name: "noShares", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "MarketResolved",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: false, name: "outcomeYes", type: "bool" },
      { indexed: false, name: "winnerShares", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "MarketCancelled",
    inputs: [{ indexed: true, name: "marketId", type: "string" }]
  },
  {
    type: "event",
    name: "PayoutClaimed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "RefundClaimed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ]
  },

  // Functions
  {
    type: "function",
    name: "createMarket",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "oracleURI", type: "string" },
      { name: "sharePrice", type: "uint256" },
      { name: "duration", type: "uint256" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "placePosition",
    stateMutability: "payable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "shares", type: "uint256" },
      { name: "encryptedVoteYes", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "adjustPosition",
    stateMutability: "payable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "newShares", type: "uint256" },
      { name: "newEncryptedVoteYes", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "submitVoteReveal",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "yesShares", type: "uint256" },
      { name: "noShares", type: "uint256" },
      { name: "yesVoters", type: "address[]" },
      { name: "noVoters", type: "address[]" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "resolveMarket",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "outcomeYes", type: "bool" },
      { name: "winners", type: "address[]" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "cancelMarket",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimPayout",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimRefund",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "listMarkets",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string[]" }]
  },
  {
    type: "function",
    name: "getMarket",
    stateMutability: "view",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: [
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "oracleURI", type: "string" },
      { name: "creator", type: "address" },
      { name: "sharePrice", type: "uint256" },
      { name: "lockTime", type: "uint256" },
      { name: "totalShares", type: "uint256" },
      { name: "totalStaked", type: "uint256" },
      { name: "cancelled", type: "bool" },
      { name: "resolved", type: "bool" },
      { name: "decryptable", type: "bool" },
      { name: "outcomeYes", type: "bool" },
      { name: "pushAll", type: "bool" },
      { name: "winnerShares", type: "uint256" },
      { name: "revealedYesShares", type: "uint256" },
      { name: "revealedNoShares", type: "uint256" }
    ]
  },
  {
    type: "function",
    name: "getPosition",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "trader", type: "address" }
    ],
    outputs: [
      { name: "exists", type: "bool" },
      { name: "claimed", type: "bool" },
      { name: "shares", type: "uint256" },
      { name: "stake", type: "uint256" }
    ]
  },
  {
    type: "function",
    name: "getEncryptedVote",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "trader", type: "address" }
    ],
    outputs: [{ type: "bytes32" }]
  }
] as const;

# PaysoNow API Documentation

## Overview

This document describes all external APIs used by the PaysoNow wallet application.

---

## 1. PocketBase Authentication API

**Base URL:** `https://id.paysonow.com`

Used for user authentication, registration, and session management via PocketBase SDK.

### Features:
- User login/register
- Email OTP verification
- Session management
- User profile data

### Implementation:
```typescript
import PocketBase from "pocketbase"
const pb = new PocketBase("https://id.paysonow.com")
```

---

## 2. Token Balance API

**Endpoint:** `POST https://id.paysonow.com/api/v2/balance-token`

Check token balance for a specific wallet address.

### Authentication
Required: Bearer token from PocketBase

### Request

**Headers:**
```
Authorization: Bearer {pocketbase_token}
Content-Type: application/json
```

**Body:**
```json
{
  "chainid": 3773,
  "tokenAddress": "0x20c0000000000000000000000000000000000000"
}
```

### Response

**Success (200):**
```json
{
  "data": {
    "balance": "1000000000",
    "decimals": 6
  },
  "success": true
}
```

**Error (4xx/5xx):**
```json
{
  "error": "Error message"
}
```

### Usage Example:
```typescript
const response = await fetch("https://id.paysonow.com/api/v2/balance-token", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    chainid: 3773,
    tokenAddress: "0x20c0000000000000000000000000000000000000",
  }),
})
```

---

## 3. Send Token API

**Endpoint:** `POST https://id.paysonow.com/api/v2/send-token`

Send/transfer tokens to another address.

### Authentication
Required: Bearer token from PocketBase

### Request

**Headers:**
```
Authorization: Bearer {pocketbase_token}
Content-Type: application/json
```

**Body:**
```json
{
  "chainid": 3773,
  "tokenAddress": "0x20c0000000000000000000000000000000000000",
  "to": "0xRecipientAddress...",
  "amount": "100",
  "passwordSecretkey": "optional_password"
}
```

### Response

**Success (200):**
```json
{
  "success": true,
  "txHash": "0xTransactionHash...",
  "message": "Transaction sent successfully"
}
```

**Error (4xx/5xx):**
```json
{
  "success": false,
  "message": "Insufficient balance",
  "error": "Error details"
}
```

### Usage Example:
```typescript
const response = await fetch("https://id.paysonow.com/api/v2/send-token", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    chainid: 3773,
    tokenAddress: "0x20c0000000000000000000000000000000000000",
    to: "0x...",
    amount: "100",
  }),
})
```

---

## 4. Transaction History API

**Endpoint:** `GET https://exp.paysonow.com/api/address/history/{walletAddress}?include=all`

Get transaction history for a wallet address.

### Authentication
Not required (public endpoint)

### Request

**Headers:**
```
Accept: application/json
```

**Path Parameters:**
- `walletAddress` - Ethereum-style wallet address

**Query Parameters:**
- `include=all` - Include all transaction details

### Response

**Success (200):**
```json
{
  "transactions": [
    {
      "hash": "0xtxhash...",
      "blockNumber": "12345",
      "timestamp": 1713000000,
      "from": "0xSender...",
      "to": "0xReceiver...",
      "value": "100000000",
      "status": "success",
      "gasUsed": "21000",
      "effectiveGasPrice": "1000000000",
      "knownEvents": []
    }
  ],
  "total": 150,
  "offset": 0,
  "limit": 10,
  "hasMore": true,
  "error": null
}
```

### Usage Example:
```typescript
const response = await fetch(
  `https://exp.paysonow.com/api/address/history/${address}?include=all`,
  {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  }
)
```

---

## 5. Token List API

**Endpoint:** `GET https://tokenlist.tokenine.workers.dev/lists/all`

Get available token lists and token information.

### Authentication
Not required (public endpoint)

### Request

**Headers:**
```
(None required)
```

### Response

**Success (200):**
```json
[
  {
    "name": "PaysoNow",
    "tokens": [
      {
        "name": "PUSD",
        "symbol": "PUSD",
        "decimals": 6,
        "chainId": 3773,
        "address": "0x20c0000000000000000000000000000000000000",
        "logoURI": "https://example.com/token-logo.png"
      }
    ]
  }
]
```

### Usage Example:
```typescript
const response = await fetch("https://tokenlist.tokenine.workers.dev/lists/all")
const lists = await response.json()
const paysoList = lists.find((list) => list.name === "PaysoNow")
```

---

## 6. Change PIN API

**Endpoint:** `POST https://id.paysonow.com/api/v2/change-pin`

Change user PIN/password secret key.

### Authentication
Required: Bearer token from PocketBase

### Request

**Headers:**
```
Authorization: Bearer {pocketbase_token}
Content-Type: application/json
```

**Body:**
```json
{
  "oldPasswordSecretkey": "123456",
  "newPasswordSecretkey": "654321"
}
```

### Response

**Success (200):**
```json
{
  "success": true,
  "message": "PIN changed successfully"
}
```

**Error (4xx/5xx):**
```json
{
  "success": false,
  "message": "Invalid old PIN"
}
```

---

## Summary

| API | Method | Base URL | Auth Required |
|-----|--------|----------|---------------|
| Authentication | Various | `https://id.paysonow.com` | Yes (PocketBase SDK) |
| Balance | POST | `https://id.paysonow.com/api/v2/balance-token` | Yes (Bearer token) |
| Send Token | POST | `https://id.paysonow.com/api/v2/send-token` | Yes (Bearer token) |
| Change PIN | POST | `https://id.paysonow.com/api/v2/change-pin` | Yes (Bearer token) |
| Transactions | GET | `https://exp.paysonow.com/api/address/history/` | No |
| Token List | GET | `https://tokenlist.tokenine.workers.dev/lists/all` | No |

---

## Chain Information

- **Chain ID:** 3773 (0xebd)
- **Chain Name:** PaysoNow
- **Native Currency:** FPUSD (decimals: 18)
- **Gas Token:** PUSD (decimals: 6)
- **RPC URL:** https://rpc.paysonow.com
- **Explorer:** https://exp.paysonow.com
- **PUSD Token Address:** 0x20c0000000000000000000000000000000000000

---

## Notes

- All authenticated APIs require a valid PocketBase Bearer token
- Token balances are returned in smallest unit (raw value)
- Amount parameters in send API should be in token's decimal format
- Transaction history API supports pagination via offset/limit parameters
- Token list responses are cached in localStorage for performance

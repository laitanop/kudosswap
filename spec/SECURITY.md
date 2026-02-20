# Security Specification

## 1. Smart Contract Threat Model

### Attack Vectors

| Threat                    | Mitigation                                          |
|---------------------------|-----------------------------------------------------|
| Reentrancy                | Checks-effects-interactions, ReentrancyGuard        |
| Oracle manipulation       | TWAP over multiple blocks, not spot price            |
| Flash loan attacks        | Fee-on-transfer handling, k invariant enforcement    |
| Front-running / MEV       | Deadline parameter, slippage protection              |
| Integer overflow          | Solidity 0.8+ built-in checks                       |
| Access control bypass     | OpenZeppelin Ownable / AccessControl                 |
| Proxy storage collision   | ERC-1967 storage slots for upgradeable periphery     |
| Denial of service         | No unbounded loops, gas-efficient patterns           |
| Token quirks              | Handle fee-on-transfer, rebasing, and 0-decimal tokens|

### Audit Checklist
- [ ] All external/public functions documented and reviewed
- [ ] No selfdestruct in any contract
- [ ] Consistent use of SafeERC20 for token transfers
- [ ] Slippage protection on all user-facing swap functions
- [ ] Deadline enforcement to prevent stale transactions
- [ ] Factory cannot create duplicate pairs
- [ ] LP token math checked for first-deposit edge case (minimum liquidity lock)
- [ ] Flash swap callback validates repayment
- [ ] Admin functions behind timelock for governance

---

## 2. Frontend Security

### Wallet Security
- Never store private keys or seed phrases
- Clear wallet state on disconnect
- Show full transaction details before signing
- Simulate transactions via Tenderly before execution
- Verify contract addresses against known registry

### Web Security
- Strict Content Security Policy (CSP) headers
- Subresource Integrity (SRI) for external scripts
- HttpOnly cookies (if any session state)
- CSRF protection on any state-changing API call
- Input sanitization for token search and custom addresses
- Domain verification on WalletConnect sessions

### Phishing Protection
- Display checksum addresses
- Warn on token addresses not in curated list
- Show contract verification status from block explorer

---

## 3. Backend Security

### API Security
- Rate limiting per IP and per API key
- Request body validation with zod on every endpoint
- Parameterized queries via Prisma (SQL injection prevention)
- No secret keys in server -- read-only blockchain access
- CORS restricted to known frontend origins
- Helmet middleware for HTTP security headers

### Infrastructure
- Secrets in environment variables, never in code
- Database connections over TLS
- Redis AUTH enabled
- API keys rotated quarterly
- Dependency audit via `npm audit` in CI

---

## 4. Operational Security

### Deployment Keys
- Contract deployment via hardware wallet multisig (Safe)
- 2-of-3 multisig for admin functions
- Timelock (48h minimum) on governance actions

### Incident Response
1. Detect via monitoring (Tenderly alerts, Forta bots)
2. Pause affected contracts if pause mechanism exists
3. Assess scope and impact
4. Communicate via official channels
5. Deploy fix and verify
6. Post-mortem and process update

### Bug Bounty Program (Immunefi)
| Severity | Reward         |
|----------|---------------|
| Critical | $50,000+       |
| High     | $10,000-50,000 |
| Medium   | $2,000-10,000  |
| Low      | $500-2,000     |

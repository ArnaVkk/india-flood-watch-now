# Security Policy

## Supported Versions

We actively support and provide security updates for the following versions of FloodWatch India:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

### How to Report

1. **Email**: Send details to security@floodwatch-india.com
2. **Encrypted Communication**: Use our PGP key for sensitive information
3. **GitHub Security Advisory**: Use GitHub's private vulnerability reporting

### What to Include

- Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

### Response Timeline

- **Acknowledgment**: Within 24 hours
- **Initial Assessment**: Within 72 hours
- **Status Update**: Weekly until resolution
- **Fix Release**: Depends on severity (see below)

### Severity Levels

#### Critical (24-48 hours)
- Remote code execution
- Authentication bypass
- Data breach potential

#### High (1 week)
- Privilege escalation
- Significant data exposure
- Service disruption

#### Medium (2-4 weeks)
- Limited data exposure
- Denial of service
- Cross-site scripting

#### Low (Next release cycle)
- Information disclosure
- Minor security improvements

## Security Best Practices

### For Contributors
- Never commit sensitive information (API keys, passwords, tokens)
- Use environment variables for configuration
- Follow secure coding practices
- Keep dependencies updated
- Run security scans before submitting PRs

### For Deployments
- Use HTTPS in production
- Configure proper CORS policies
- Implement rate limiting
- Regular security audits
- Monitor for suspicious activity
- Keep systems updated

## Disclosure Policy

When we receive a security bug report, we will:

1. Confirm the problem and determine affected versions
2. Audit code to find any similar problems
3. Prepare fixes for all supported versions
4. Release patches as quickly as possible

## Hall of Fame

We recognize security researchers who help improve our security:

*Currently empty - be the first to contribute!*

## Contact

For any security-related questions or concerns:
- Email: security@floodwatch-india.com
- GitHub: [@2Arnav0](https://github.com/2Arnav0)

## Legal

This security policy is subject to our [Terms of Service](https://floodwatch-india.com/terms) and [Privacy Policy](https://floodwatch-india.com/privacy).

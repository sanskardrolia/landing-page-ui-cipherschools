import { fmtJoined, nameFrom, pad, rupees, shareText } from './waitlistUtils';

/* ══════════════════════════════════════════════════════════════
   Waitlist confirmation email: sent right after someone joins.
   Email-safe HTML: tables for layout, inline styles only, 600px wide,
   system fonts (custom fonts don't load in most inboxes), no JS.
   Fill it with waitlistEmailHtml({...}) on the server when sending.
   Each fact appears once: the pass carries number, name and date; the
   orange box carries the reward and how to claim it.
   Placeholders left for the email service: {{unsubscribe_url}}.
   The logo must be an absolute, publicly hosted URL in the real email.
   ══════════════════════════════════════════════════════════════ */

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const DISPLAY = "'Arial Black', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace";

// CONFIRM these are the official accounts before sending
const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/cipherschools/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/cipherschools/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@CipherSchools' }
];

const COMING = [
  'Practice DSA, system design &amp; dev as you learn',
  'A.I.-powered mock interviews',
  'A.I.-proctored, company-specific tests'
];

export const WAITLIST_EMAIL_SUBJECT = (number) => `You're in at #${pad(number)} 🔥 | CipherSchools Pro Access`;

export const waitlistEmailHtml = ({ email, number, joined, guess, inviteUrl, logoUrl }) => {
  const first = esc(nameFrom(email).split(' ')[0]);
  const no = `#${pad(number)}`;
  const signupUrl = `${new URL(inviteUrl).origin}/login?signup=1`;
  const whatsApp = `https://wa.me/?text=${encodeURIComponent(`${shareText(number)} ${inviteUrl}`)}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>You're on the CipherSchools waitlist</title>
  <style>
    @media (max-width: 620px) {
      .wrap { width: 100% !important; }
      .pad { padding-left: 22px !important; padding-right: 22px !important; }
      .num { font-size: 44px !important; }
      .h1 { font-size: 24px !important; }
      .btn { display: block !important; padding-right: 0 !important; }
      .btn a { display: block !important; text-align: center; }
      .btns, .btn table { width: 100% !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#F6F5F3;">
  <!-- inbox preview line -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your spot is saved at ${no}, and 2 months of Pro access are yours at launch.&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F5F3;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#FFFFFF;border:1px solid #ECE7E1;border-radius:4px;">

          <!-- brand -->
          <tr>
            <td class="pad" style="padding:26px 40px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                <td style="padding-right:8px;vertical-align:middle;"><img src="${esc(logoUrl)}" width="26" height="26" alt="" style="display:block;border:0;"></td>
                <td style="vertical-align:middle;font:700 16px ${SANS};color:#0B0B0D;">CipherSchools</td>
              </tr></table>
            </td>
          </tr>

          <!-- the pass: same card as on the site, drawn with tables (no image, no QR) -->
          <tr>
            <td class="pad" style="padding:24px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ECE7E1;border-radius:4px;background:#FFF9F3;background-image:linear-gradient(135deg,#FFFFFF 0%,#FFF6EC 55%,#F6F2FF 100%);box-shadow:0 18px 40px -26px rgba(17,24,39,0.45);">
                <tr>
                  <td style="padding:22px 22px 0;">
                    <p style="margin:0;font:700 10px ${MONO};letter-spacing:0.24em;color:#C2620A;">EARLY ACCESS PASS</p>
                    <p style="margin:12px 0 0;font:600 10px ${MONO};letter-spacing:0.2em;color:#8A8580;">WAITLIST NO.</p>
                    <p class="num" style="margin:2px 0 0;font:900 58px/1 ${DISPLAY};letter-spacing:-0.03em;color:#0B0B0D;">${no}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px 22px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed #E3DCD3;"><tr>
                      <td style="padding-top:14px;vertical-align:bottom;">
                        <p style="margin:0;font:700 16px ${SANS};color:#0B0B0D;">${esc(nameFrom(email))}</p>
                      </td>
                      <td align="right" style="padding-top:14px;vertical-align:bottom;">
                        <p style="margin:0;font:600 10px ${MONO};letter-spacing:0.14em;color:#8A8580;">JOINED</p>
                        <p style="margin:2px 0 0;font:700 12px ${MONO};letter-spacing:0.08em;color:#0B0B0D;">${esc(fmtJoined(joined))}</p>
                      </td>
                    </tr></table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- hero -->
          <tr>
            <td class="pad" style="padding:28px 40px 0;">
              <h1 class="h1" style="margin:0;font:800 28px/1.2 ${SANS};letter-spacing:-0.02em;color:#0B0B0D;">You're in, ${first}.</h1>
              <p style="margin:16px 0 0;font:400 15px/1.6 ${SANS};color:#4B4743;">CipherSchools is upgrading for an A.I. era. Your spot is saved, and you'll be among the first in when we launch.</p>
            </td>
          </tr>

          <!-- the reward -->
          <tr>
            <td class="pad" style="padding:24px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:4px;background:#E2580B;background-image:linear-gradient(135deg,#F3912E,#E2580B);">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0;font:800 18px/1.35 ${SANS};color:#FFFFFF;">🎁 2 months of Pro access, FREE</p>
                    <p style="margin:6px 0 0;font:400 14px/1.55 ${SANS};color:#FFF4EA;">To claim it, sign up on CipherSchools with <b style="color:#FFFFFF;">${esc(email)}</b>. Already have an account with this email? You're all set, we add it at launch.</p>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;"><tr><td style="border-radius:4px;background:#FFFFFF;">
                      <a href="${esc(signupUrl)}" style="display:inline-block;padding:10px 16px;font:700 13px ${SANS};color:#C2410C;text-decoration:none;border-radius:4px;">Sign up with this email &rarr;</a>
                    </td></tr></table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

${guess != null ? `
          <!-- the price guess -->
          <tr>
            <td class="pad" style="padding:16px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px dashed #F3912E;border-radius:4px;">
                <tr>
                  <td style="padding:14px 20px;font:400 14px/1.55 ${SANS};color:#4B4743;">
                    🎯 Your guess for 12 months of Pro: <b style="color:#E2580B;">${esc(rupees(guess))}</b><br>
                    <span style="font-size:13px;color:#8A8580;">Guess close and get <b style="color:#9A3412;">1 extra month</b> of Pro free. We reveal the price at launch.</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>` : ''}

          <!-- what's coming -->
          <tr>
            <td class="pad" style="padding:30px 40px 0;">
              <p style="margin:0 0 10px;font:700 15px ${SANS};color:#0B0B0D;">What's coming</p>
              <table role="presentation" cellpadding="0" cellspacing="0">${COMING.map((c) => `
                <tr>
                  <td style="padding:5px 10px 5px 0;vertical-align:top;font:700 14px ${SANS};color:#F3912E;">✓</td>
                  <td style="padding:5px 0;font:400 14px/1.5 ${SANS};color:#4B4743;">${c}</td>
                </tr>`).join('')}
                <tr>
                  <td style="padding:5px 10px 5px 0;vertical-align:top;font:700 14px ${SANS};color:#A3A3A3;">+</td>
                  <td style="padding:5px 0;font:400 14px/1.5 ${SANS};color:#8A8580;">and more</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- invite -->
          <tr>
            <td class="pad" style="padding:30px 40px 36px;">
              <p style="margin:0;font:700 15px ${SANS};color:#0B0B0D;">Bring your friends along</p>
              <p style="margin:4px 0 16px;font:400 14px/1.55 ${SANS};color:#6B7280;">Send it to your friends on WhatsApp. The more of them join with your link, the higher you climb.</p>
              <table role="presentation" cellpadding="0" cellspacing="0" class="btns"><tr>
                <td class="btn" style="padding:0;">
                  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:4px;background:#1FA855;">
                    <a href="${esc(whatsApp)}" style="display:inline-block;padding:13px 20px;font:700 14px ${SANS};color:#FFFFFF;text-decoration:none;border-radius:4px;">Share on WhatsApp</a>
                  </td></tr></table>
                </td>

              </tr></table>
              <p style="margin:12px 0 0;font:400 12px/1.5 ${SANS};color:#8A8580;">Or copy your link: <span style="font-family:${MONO};color:#4B4743;word-break:break-all;">${esc(inviteUrl)}</span></p>
            </td>
          </tr>
        </table>

        <!-- footer -->
        <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;">
          <tr>
            <td align="center" class="pad" style="padding:24px 40px 0;">
              <p style="margin:0 0 10px;font:600 12px ${SANS};color:#6B7280;">Follow along while we build</p>
              <table role="presentation" cellpadding="0" cellspacing="0"><tr>${SOCIALS.map((n) => `
                <td style="padding:0 4px;"><a href="${n.href}" style="display:inline-block;padding:7px 12px;font:600 12px ${SANS};color:#0B0B0D;text-decoration:none;background:#FFFFFF;border:1px solid #E8E6E3;border-radius:4px;">${n.label}</a></td>`).join('')}
              </tr></table>
            </td>
          </tr>
          <tr>
            <td class="pad" style="padding:18px 40px 0;font:400 12px/1.6 ${SANS};color:#A3A3A3;text-align:center;">
              You're getting this because ${esc(email)} joined the CipherSchools waitlist.<br>
              <a href="{{unsubscribe_url}}" style="color:#8A8580;">Unsubscribe</a> &nbsp;·&nbsp; CipherSchools
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

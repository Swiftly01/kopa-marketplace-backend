// Escape admin text so it can never inject markup
const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Build a simple, email-client-safe layout
export function buildCampaignEmail(c: { title: string; message: string; imageUrl?: string; linkUrl?: string }): string {
  const image = c.imageUrl
    ? `<img src="${escapeHtml(c.imageUrl)}" alt="${escapeHtml(c.title)}" width="600" style="display:block;width:100%;height:auto">`
    : '';
  const button = c.linkUrl
    ? `<p><a href="${escapeHtml(c.linkUrl)}" style="background:#0a8f3c;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">Visit KopaMart</a></p>`
    : '';
  return `<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#1f2937">${image}<div style="padding:24px"><h2>${escapeHtml(c.title)}</h2><p style="white-space:pre-line;line-height:1.6">${escapeHtml(c.message)}</p>${button}</div></div>`;
}

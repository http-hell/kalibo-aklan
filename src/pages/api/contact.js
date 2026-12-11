import { Resend } from "resend";
import {
  CONTACT_TO_EMAIL,
  RESEND_API_KEY,
  RESEND_FROM_EMAIL,
} from "astro:env/server";

export const prerender = false;

const DEFAULT_FROM_EMAIL = "Kalibo & Aklan <onboarding@resend.dev>";

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function textField(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function respond(request, payload, status) {
  const acceptsHtml = request.headers.get("accept")?.includes("text/html");

  if (acceptsHtml) {
    const heading = payload.ok ? "Thank you for reaching out." : "We couldn't send your message.";
    const detail = escapeHtml(payload.message);

    return new Response(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F2E8D5"><title>${heading} | Kalibo &amp; Aklan</title></head><body style="margin:0;padding:48px 20px;background:#F2E8D5;color:#171717;font-family:Arial,sans-serif;line-height:1.6"><main style="max-width:620px;margin:10vh auto;padding:36px;border:1px solid #D7C9B2;background:#FBF7EF"><p style="color:#9D2929;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Kalibo &amp; Aklan · Cultural Guide</p><h1 style="font-family:Georgia,serif;font-weight:normal">${heading}</h1><p>${detail}</p><a href="/visit" style="color:#9D2929;font-weight:bold">Return to visitor notes</a></main></body></html>`,
      {
        status,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "text/html; charset=utf-8",
        },
      },
    );
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function createEmailHtml({ name, email, message, submittedAt }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const replyUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: Your message to Kalibo & Aklan")}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New message for Kalibo &amp; Aklan</title>
  </head>
  <body style="margin:0;padding:40px 16px;background:#ffffff;color:#1A1612;font-family:'Helvetica Neue',Arial,sans-serif;line-height:1.6">

    <!-- Wrapper -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto">
      <tr><td>

        <!-- Header -->
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#1A1612;border-radius:12px 12px 0 0;overflow:hidden">
          <tr>
            <td style="padding:36px 36px 28px">
              <!-- Eyebrow -->
              <p style="margin:0 0 10px;color:#C69A43;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;font-family:'Helvetica Neue',Arial,sans-serif">Kalibo &amp; Aklan · Cultural Guide</p>
              <!-- Title -->
              <h1 style="margin:0;color:#F5EDD8;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;line-height:1.3">New message from your guide</h1>
              <!-- Gold rule -->
              <div style="margin-top:20px;height:2px;width:48px;background:#C69A43;border-radius:1px"></div>
            </td>
          </tr>
        </table>

        <!-- Body card -->
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#FAF6EE;border-left:1px solid #DDD0B8;border-right:1px solid #DDD0B8">
          <tr>
            <td style="padding:32px 36px 0">

              <!-- Sender info row -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px">
                <tr>
                  <!-- Avatar initials -->
                  <td width="52" valign="top" style="padding-right:14px">
                    <div style="width:48px;height:48px;border-radius:50%;background:#C69A43;text-align:center;line-height:48px;color:#1A1612;font-size:18px;font-weight:700;font-family:'Helvetica Neue',Arial,sans-serif">${safeName.charAt(0).toUpperCase()}</div>
                  </td>
                  <td valign="top">
                    <p style="margin:0;font-size:17px;font-weight:700;color:#1A1612">${safeName}</p>
                    <p style="margin:2px 0 0"><a href="mailto:${encodeURIComponent(email)}" style="color:#8B2020;font-size:14px;text-decoration:none">${safeEmail}</a></p>
                  </td>
                  <td valign="top" align="right">
                    <p style="margin:0;color:#8A7F72;font-size:12px;white-space:nowrap">${submittedAt}</p>
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <div style="height:1px;background:#E5D9C5;margin-bottom:24px"></div>

              <!-- Message label -->
              <p style="margin:0 0 10px;color:#8A7F72;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase">Message</p>

              <!-- Message block -->
              <div style="padding:20px 22px;border-left:3px solid #C69A43;background:#F2EAD8;border-radius:0 6px 6px 0;font-size:15px;line-height:1.75;color:#2A2318;overflow-wrap:anywhere">${safeMessage}</div>

            </td>
          </tr>

          <!-- Reply CTA -->
          <tr>
            <td style="padding:28px 36px 36px">
              <a href="${replyUrl}"
                 style="display:inline-block;padding:12px 28px;background:#8B2020;color:#FAF6EE;font-size:14px;font-weight:700;text-decoration:none;border-radius:6px;letter-spacing:0.5px;font-family:'Helvetica Neue',Arial,sans-serif">
                Reply to ${safeName} →
              </a>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#1A1612;border-radius:0 0 12px 12px">
          <tr>
            <td style="padding:20px 36px;text-align:center">
              <p style="margin:0;color:#6B6055;font-size:11px">This notification was sent from the contact form at <span style="color:#8A7F72">kaliboaklan.com</span></p>
            </td>
          </tr>
        </table>

      </td></tr>
    </table>

  </body>
</html>`;
}

export async function POST({ request }) {
  const contentType = request.headers.get("content-type") ?? "";
  if (
    !contentType.includes("multipart/form-data") &&
    !contentType.includes("application/x-www-form-urlencoded")
  ) {
    return respond(
      request,
      { ok: false, message: "Submit the contact form to send a message." },
      415,
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Contact form data could not be read.", error);
    return respond(
      request,
      { ok: false, message: "The form submission could not be read. Please try again." },
      400,
    );
  }

  if (textField(formData, "website")) {
    return respond(
      request,
      { ok: false, message: "This submission could not be processed. Please try again." },
      400,
    );
  }

  const name = textField(formData, "name").replace(/[\u0000-\u001f\u007f]/g, " ");
  const email = textField(formData, "email");
  const message = textField(formData, "message");
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    !name ||
    name.length > 100 ||
    !emailLooksValid ||
    email.length > 254 ||
    !message ||
    message.length > 3000
  ) {
    return respond(
      request,
      { ok: false, message: "Check your name, email address, and message, then try again." },
      400,
    );
  }

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("Contact email service is missing required server configuration.");
    return respond(
      request,
      {
        ok: false,
        message: "The contact service is not configured. Please try again later.",
      },
      503,
    );
  }

  const from = RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const submittedAt = `${new Date().toLocaleString("en-PH", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  })} PHT`;
  const subjectName = name.replace(/[\r\n]+/g, " ");

  try {
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `New Kalibo & Aklan guide message from ${subjectName}`,
      text: `NEW KALIBO & AKLAN GUIDE MESSAGE\n\nFrom: ${name}\nEmail: ${email}\nReceived: ${submittedAt}\n\nMessage:\n${message}`,
      html: createEmailHtml({ name, email, message, submittedAt }),
    });

    if (error) {
      console.error("Resend could not deliver the contact message.", error);
      return respond(
        request,
        { ok: false, message: "Your message could not be sent right now. Please try again later." },
        502,
      );
    }

    return respond(
      request,
      { ok: true, message: "Thank you. Your message has been sent to the guide team." },
      200,
    );
  } catch (error) {
    console.error("Contact message delivery failed.", error);
    return respond(
      request,
      { ok: false, message: "Your message could not be sent right now. Please try again later." },
      502,
    );
  }
}

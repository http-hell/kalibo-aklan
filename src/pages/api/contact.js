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
  <body style="margin:0;padding:32px 12px;background:#F2E8D5;color:#171717;font-family:Arial,sans-serif;line-height:1.6">
    <main style="max-width:600px;margin:0 auto;border:1px solid #D7C9B2;background:#FBF7EF">
      <header style="padding:24px 30px;background:#171717;color:#F2E8D5">
        <p style="margin:0;color:#C69A43;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Kalibo &amp; Aklan</p>
        <h1 style="margin:8px 0 0;font-family:Georgia,serif;font-size:26px;font-weight:normal">A new guide message</h1>
      </header>
      <section style="padding:26px 30px">
        <p style="margin:0 0 4px;color:#655D52;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">From</p>
        <p style="margin:0 0 18px;font-size:17px;font-weight:bold">${safeName}</p>
        <p style="margin:0 0 4px;color:#655D52;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">Email</p>
        <p style="margin:0 0 18px"><a href="mailto:${encodeURIComponent(email)}" style="color:#9D2929">${safeEmail}</a></p>
        <p style="margin:0 0 4px;color:#655D52;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">Received</p>
        <p style="margin:0 0 24px">${submittedAt}</p>
        <p style="margin:0 0 8px;color:#655D52;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">Message</p>
        <div style="padding:18px;border-left:3px solid #C69A43;background:#F2E8D5;overflow-wrap:anywhere">${safeMessage}</div>
        <p style="margin:24px 0 0"><a href="${replyUrl}" style="color:#9D2929;font-weight:bold">Reply to ${safeName}</a></p>
      </section>
    </main>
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

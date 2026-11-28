import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import {fileURLToPath as __ihFileURLToPath} from "node:url";
import {dirname as __ihDirname} from "node:path";
const __dirname=__ihDirname(__ihFileURLToPath(import.meta.url));
let __ihExport;




function createTransporter() {
  const required = [
    "SMTP_SERVER",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "EMAIL_SENDER",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing SMTP environment variables: ${missing.join(", ")}`,
    );
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_SERVER,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    requireTLS: Number(process.env.SMTP_PORT) === 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = createTransporter();
  }

  return transporter;
}

async function sendMail(to, subject, html) {
  const logo=path.resolve(__dirname,"../../../client/public/images/favicon.png");
  const hasLogo=fs.existsSync(logo);
  const branded=`<div style="background:#f3f4f6;padding:24px;font-family:Arial,sans-serif;color:#202124"><div style="max-width:600px;margin:auto;background:white;border-radius:12px;overflow:hidden"><header style="background:#111317;color:white;padding:24px;text-align:center">${hasLogo?'<img src="cid:ironhouse-logo" width="80" alt="IRON HOUSE"/>':''}<h2 style="color:#FF7417;margin:8px">IRON HOUSE</h2>Gym &amp; Fitness</header><div style="padding:24px">${html.replace(/<a href=/g,'<a style="display:inline-block;background:#FF7417;color:white;padding:12px 18px;border-radius:6px;text-decoration:none" href=').replace(/<h1>/g,'<h1 style="color:#FF7417">')}</div><footer style="background:#111317;color:#ddd;padding:16px;text-align:center">IRON HOUSE Gym &amp; Fitness</footer></div></div>`;
  const info = await getTransporter().sendMail({
    from: process.env.EMAIL_SENDER,
    to,
    subject,
    html:branded,
    attachments:hasLogo?[{filename:"favicon.png",path:logo,cid:"ironhouse-logo"}]:[],
  });

  return info;
}

async function verifyEmailService() {
  return getTransporter().verify();
}

__ihExport = {
  sendMail,
  verifyEmailService,
};

export default __ihExport;
export { __ihExport as "module.exports" };

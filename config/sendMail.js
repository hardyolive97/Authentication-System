import {createTransport} from "nodemailer";

// const sendMail = async ({email, subject, html}) => {
//     const transporter = createTransport({
//         host:"smtp.gmail.com",
//         port:465,
//         auth:{
//             user:process.env.SMTP_USER,
//             pass:process.env.SMTP_PASSWORD
//         }
// });
//     await transporter.sendMail({
//         from:process.env.SMTP_USER,
//         to:email,
//         subject,
//         html
//     });
// };
// export default sendMail;
const sendMail = async ({ email, subject, html }) => {
  console.log("SMTP_USER:", process.env.SMTP_USER);
  console.log("Sending mail to:", email);
  console.log("USER:", process.env.SMTP_USER);
console.log("PASS LENGTH:", process.env.SMTP_PASSWORD?.length);

  const transporter = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // add this
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject,
    html,
  });

  console.log("Mail sent:", info.messageId);
};
export default sendMail;
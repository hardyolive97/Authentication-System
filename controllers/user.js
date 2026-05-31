import TryCatch from "../middlewares/TryCatch.js";
import sanitize from "mongo-sanitize";
import registerSchema from "../config/zod.js";
import { redisClient } from "../index.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import sendMail from "../config/sendMail.js";
import { getVerifyEmailHtml } from "../config/html.js";
// export const registerUser = TryCatch(async (req, res) => {

//     const sanitizedBody = sanitize(req.body);

//     const validatedData = registerSchema.safeParse(sanitizedBody);
//     if (!validatedData.success) {
//         const zodErrors = validatedData.error;
//         return res.status(400).json({ message: validatedData.error.issues[0].message });
//     }
//     const { name, email, password } = validatedData;

//     const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;
//     if(await redisClient.get(rateLimitKey)){
//         return res.status(429).json({ message: "Too many registration attempts. Please try again later." });
//     }
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//         return res.status(400).json({ message: "User with this email already exists" });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);

//     const verifyToken = crypto.randomBytes(32).toString("hex");
//     const verifyKey = `verify-token:${verifyToken}`;

//     const datatostore = JSON.stringify({ 
//         name,
//         email, 
//         password: hashedPassword 
//     });
//     await redisClient.set(verifyKey, datatostore , {
//         EX: 300
//     });
//     const subject = "Verify your email";
//     //const html = getVerifyEmailHtml({ email, token: verifyToken });
//     const html = "<h1>Test Email</h1>";
//     await sendMail({email, subject, html});

//     await redisClient.set(rateLimitKey, "1", {
//         EX: 60
//     });


//     res.json({
//         message: "Please check your email to verify your account."
//     });
// });
export const registerUser = TryCatch(async (req, res) => {
    console.log("1. Request received");

    const sanitizedBody = sanitize(req.body);
    console.log("2. Body sanitized");

    const validatedData = registerSchema.safeParse(sanitizedBody);
    console.log("3. Validation completed");

    if (!validatedData.success) {
        console.log("❌ Validation failed");
        return res.status(400).json({
            message: validatedData.error.issues[0].message
        });
    }

    // IMPORTANT: notice .data
    const { name, email, password } = validatedData.data;
    console.log("4. Data extracted:", email);

    const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;

    const rateLimitExists = await redisClient.get(rateLimitKey);
    console.log("5. Redis rate-limit checked");

    if (rateLimitExists) {
        console.log("❌ Rate limited");
        return res.status(429).json({
            message: "Too many registration attempts."
        });
    }

    const existingUser = await User.findOne({ email });
    console.log("6. MongoDB user check completed");

    if (existingUser) {
        console.log("❌ User already exists");
        return res.status(400).json({
            message: "User with this email already exists"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("7. Password hashed");

    const verifyToken = crypto.randomBytes(32).toString("hex");
    console.log("8. Verify token generated");

    const verifyKey = `verify-token:${verifyToken}`;

    const datatostore = JSON.stringify({
        name,
        email,
        password: hashedPassword
    });

    await redisClient.set(verifyKey, datatostore, {
        EX: 300
    });

    console.log("9. Verification data stored in Redis");

    const subject = "Verify your email";
    const html = getVerifyEmailHtml({ email, token: verifyToken });

    console.log("10. About to send email");

    await sendMail({
        email,
        subject,
        html
    });

    console.log("11. Email sent successfully");

    await redisClient.set(rateLimitKey, "1", {
        EX: 60
    });

    console.log("12. Rate-limit key stored");

    res.json({
        message: "Please check your email to verify your account."
    });
});
export const verifyUser = TryCatch(async (req, res) => {
    const { token } = req.params;
    if (!token) {
        return res.status(400).json({ message: "Token is required" });
    }
    const verifyKey = `verify-token:${token}`;
    const userDataJson = await redisClient.get(verifyKey);
    if (!userDataJson) {
        return res.status(400).json({ message: "Invalid or expired token" });
    }
    const userData = JSON.parse(userDataJson);
    const { name, email, password } = userData;

    const newUser = await User.create({
        name:userData.name,
        email:userData.email,
        password:userData.password
    });
    await newUser.save();
    await redisClient.del(verifyKey);
    res.json({ message: "Email verified successfully. You can now log in." });
});
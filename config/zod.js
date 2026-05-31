import {z} from "zod";

const registerSchema = z.object({
    email: z.string().email("email must be valid"),
    name: z.string().min(3,"must be 3 characters long").max(50),
    password: z.string().min(6,"must be at least 6 characters long").max(100)
});

export default registerSchema;
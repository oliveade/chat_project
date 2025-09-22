import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@/generated/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Tous les champs sont obligatoires" });
  }

  try {
    const getUser = await prisma.user.findUnique({ where: { email } });

    if (!getUser || !(await bcrypt.compare(password, getUser.password))) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }
    const token = jwt.sign(
      { id: getUser.id, role: getUser.role },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.status(200).json({
      token,
      user: {
        id: getUser.id,
        name: getUser.name,
        email: getUser.email,
        role: getUser.role,
      },
    });
  } catch (error) {
    console.error("Erreur login:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

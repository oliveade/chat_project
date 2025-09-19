import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export default async function handler( req:NextApiRequest, res:NextApiResponse) {

    if(req.method !== "POST"){
        return res.status(405).end();
    }
    const {name, email, password} =req.body;

    if(!name || !email || !password){
        return res.status(400).json({message: "tous les champs requis"});
    }
    const userExist = await prisma.user.findUnique({where : {email}});

    if(userExist){
        return res.status(400).json({message: "Cet utilisateur existe déjà"});
    }
    const hashPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data :{
            name,
            email,
            password : hashPassword
        }
    });

    return res.status(201).json({ mesage : "Utilisateur crée avec succès" , user : {"id" : user.id , "email" : user.email}});
}
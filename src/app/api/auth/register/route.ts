import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sendAdminNotification } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, companyName, firstName, lastName, phone, address, zip, country, euVat } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    // The registration form enforces this client-side (minLength={8}) but
    // that's trivially bypassed by posting to this route directly — the
    // server must be the one that actually enforces it.
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const phoneDigits = cleanPhone.replace(/[^\d]/g, "");
    if (!cleanPhone.startsWith("+") || phoneDigits.length < 6) {
      return NextResponse.json(
        { error: "Please provide a valid mobile phone number including country calling code (e.g. +49 ...)." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists." }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const fullName = `${firstName || ''} ${lastName || ''}`.trim() || null;

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: fullName,
        firstName,
        lastName,
        phone,
        companyName,
        address,
        zip,
        country,
        euVat
      }
    });

    // Notify Daniel per request
    await sendAdminNotification(
      "Neue Benutzerregistrierung auf Tunerportal",
      `Ein neuer Benutzer hat sich registriert:\n\nName: ${fullName}\nFirma: ${companyName || 'Keine Angabe'}\nEmail: ${email}\nTelefon: ${cleanPhone}\nLand: ${country || 'Keine Angabe'}\nEuVat: ${euVat || 'Keine'}`
    );

    return NextResponse.json({ user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error("Registration error", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}

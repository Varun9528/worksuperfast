import clientPromise from '@/lib/mongodb';
import { compare, hash } from 'bcryptjs';

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, oldPassword, newPassword, confirmNewPassword } = body;

    if (!email || !oldPassword || !newPassword || !confirmNewPassword) {
      return Response.json({ success: false, message: "All fields are required" }, { status: 400 });
    }

    if (newPassword !== confirmNewPassword) {
      return Response.json({ success: false, message: "New passwords do not match" }, { status: 400 });
    }

    // Get database connection
    const client = await clientPromise;
    const db = client.db();
    const usersCollection = db.collection('users');

    // Find user by email
    const user = await usersCollection.findOne({ email });
    if (!user) {
      return Response.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Validate old password
    const isMatch = await compare(oldPassword, user.password);
    if (!isMatch) {
      return Response.json({ success: false, message: "Current password is incorrect" }, { status: 400 });
    }

    // Hash new password
    const hashedPassword = await hash(newPassword, 12);

    // Update password in database
    await usersCollection.updateOne(
      { email },
      { $set: { password: hashedPassword, updatedAt: new Date() } }
    );

    return Response.json({
      success: true,
      message: "Password updated successfully!"
    });
  } catch (error) {
    console.error("API Error:", error);
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 });
  }
}

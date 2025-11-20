import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { currentPassword, newPassword, secretCode } = await req.json();
    
    if (!currentPassword || !newPassword || !secretCode) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }
    
    // Verify secret code (in a real implementation, this would check against a stored code)
    if (secretCode !== '123456') {
      return NextResponse.json({ success: false, message: 'Invalid secret code' }, { status: 401 });
    }
    
    if (newPassword.length < 6) {
      return NextResponse.json({ success: false, message: 'Password must be at least 6 characters long' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the admin user (in a real implementation, you would verify the current password)
    // For demo purposes, we'll just find the first admin user
    const adminUser = await db.collection('users').findOne({ role: 'admin' });
    
    if (!adminUser) {
      return NextResponse.json({ success: false, message: 'Admin user not found' }, { status: 404 });
    }
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update admin password in database
    const result = await db.collection('users').updateOne(
      { _id: adminUser._id },
      { $set: { password: hashedPassword } }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Failed to update password' }, { status: 500 });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('[CHANGE_PASSWORD_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to change password' }, { status: 500 });
  }
}
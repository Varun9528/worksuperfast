const { MongoClient } = require('mongodb');

async function checkReferralCode() {
  const uri = 'mongodb+srv://varuntirole210:Varun%4007067@worksuperfast.2ra3pek.mongodb.net/worksuperfast?retryWrites=true&w=majority&appName=worksuperfast';
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('worksuperfast');
    const user = await db.collection('users').findOne({ email: 'admin@worksuperfast.com' });
    
    if (user) {
      console.log('User found:');
      console.log('Name:', user.name);
      console.log('Email:', user.email);
      console.log('Referral Code:', user.referralCode || 'Not found');
      console.log('All user data:', JSON.stringify(user, null, 2));
    } else {
      console.log('User not found');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

checkReferralCode();
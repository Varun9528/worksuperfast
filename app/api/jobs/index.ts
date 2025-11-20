import { NextApiRequest, NextApiResponse } from 'next'
import clientPromise from '@/lib/mongodb'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const client = await clientPromise
  const db = client.db()
  const collection = db.collection('jobs')

  switch (req.method) {
    case 'GET':
      try {
        const allJobs = await collection.find({}).sort({ createdAt: -1 }).toArray()
        // Always return an array of jobs
        return res.status(200).json(allJobs)
      } catch (error) {
        console.error('Jobs GET Error:', error)
        return res.status(500).json({ success: false, message: 'Failed to fetch jobs' })
      }

    case 'POST':
      try {
        const {
          title,
          description,
          category,
          paymentType,
          payment,
          state,
          city,
          pincode,
          name,
          phone,
          email,
          location,
          postedBy
        } = req.body

        const jobData = {
          title,
          description,
          category,
          paymentType,
          payment,
          state,
          city,
          pincode,
          name,
          phone,
          email,
          location: location ? JSON.parse(location) : null,
          postedBy,
          status: 'pending', // Set default status to pending
          createdAt: new Date(),
          updatedAt: new Date()
        }

        const result = await collection.insertOne(jobData)
        
        // Create notification for admin
        await db.collection('notifications').insertOne({
          userId: 'admin', // Admin user ID
          title: 'New Job Posted',
          message: `A new job has been posted: ${title}`,
          type: 'job_posted',
          relatedId: result.insertedId,
          isRead: false,
          createdAt: new Date()
        })
        
        return res.status(201).json({ success: true, insertedId: result.insertedId })
      } catch (error) {
        console.error('Job POST Error:', error)
        return res.status(500).json({ success: false, message: 'Job post failed' })
      }

    default:
      return res.status(405).json({ success: false, message: 'Method not allowed' })
  }
}
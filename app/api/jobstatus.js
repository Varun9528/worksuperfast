// import dbConnect from "@/lib/dbConnect";
// import Job from "@/models/Job";
// import Notification from "@/models/Notification";
// import User from "@/models/User";

// export default async function handler(req, res) {
//   if (req.method !== "POST")
//     return res.status(405).json({ success: false, message: "Method not allowed" });

//   await dbConnect();

//   const { jobId, newStatus } = req.body;

//   try {
//     const job = await Job.findById(jobId);
//     if (!job) return res.status(404).json({ success: false, message: "Job not found" });

//     job.status = newStatus;
//     await job.save();

//     const user = await User.findById(job.postedBy);
//     if (!user) return res.status(404).json({ success: false, message: "User not found" });

//     await Notification.create({
//       userId: user._id,
//       title: `Your Job "${job.title}" is now "${newStatus}"`,
//       message: `Your job post has been ${newStatus} by admin.`,
//       type: "job_status",
//       relatedId: job._id,
//       isRead: false,
//       createdAt: new Date(),
//     });

//     return res.status(200).json({ success: true, message: "Job status updated & notification sent" });
//   } catch (err) {
//     console.error("Error updating job status:", err);
//     return res.status(500).json({ success: false, message: "Server error" });
//   }
// }


// File: /pages/api/users/jobstatus.js
import dbConnect from "@/lib/dbConnect";
import Job from "@/models/Job";
import Notification from "@/models/Notification";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  await dbConnect();

  const { jobId, newStatus } = req.body;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // Update Job Status
    job.status = newStatus;
    job.updatedAt = new Date();
    await job.save();

    // Notification for the job poster
    if (job.postedBy) {
      await Notification.create({
        userId: job.postedBy,
        title: `Your job "${job.title}" has been ${newStatus}`,
        message: newStatus === "approved"
          ? "Your job has been approved by the admin."
          : "Your job status has been updated by the admin.",
        type: "job_status",
        relatedId: job._id,
        isRead: false,
        createdAt: new Date()
      });
    }

    return res.status(200).json({ success: true, message: "Job status updated & notification sent" });

  } catch (err) {
    console.error("Error updating job status:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

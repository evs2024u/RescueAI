import express from "express";
import protect from "../middleware/authMiddleware.js";
import Notification from "../model/Notification.js";

const router = express.Router();

/**
 * GET /api/notifications
 * Fetch all notifications for the logged-in user (paginated)
 */
router.get("/", protect, async (req, res) => {
    try {
        const { page = 1, limit = 30, unreadOnly } = req.query;
        const userId = req.user._id;

        const query = {
            $or: [
                { recipient: userId },
                { donor: userId }
            ]
        };

        if (unreadOnly === "true") {
            query.isRead = false;
        }

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .lean();

        const total = await Notification.countDocuments(query);
        const unreadCount = await Notification.countDocuments({
            ...query,
            isRead: false,
        });

        res.json({
            success: true,
            notifications,
            total,
            unreadCount,
            page: parseInt(page),
            pages: Math.ceil(total / limit),
        });
    } catch (err) {
        console.error("Error fetching notifications:", err);
        res.status(500).json({ message: err.message });
    }
});

/**
 * GET /api/notifications/unread-count
 * Quick count of unread notifications
 */
router.get("/unread-count", protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const count = await Notification.countDocuments({
            $or: [{ recipient: userId }, { donor: userId }],
            isRead: false,
        });
        res.json({ success: true, count });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/**
 * PUT /api/notifications/:id/read
 * Mark a single notification as read
 */
router.put("/:id/read", protect, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                $or: [{ recipient: req.user._id }, { donor: req.user._id }],
            },
            { isRead: true, readAt: new Date() },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        res.json({ success: true, notification });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read for the current user
 */
router.put("/read-all", protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const result = await Notification.updateMany(
            {
                $or: [{ recipient: userId }, { donor: userId }],
                isRead: false,
            },
            { isRead: true, readAt: new Date() }
        );

        res.json({ success: true, modifiedCount: result.modifiedCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/**
 * DELETE /api/notifications/:id
 * Delete a single notification
 */
router.delete("/:id", protect, async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            $or: [{ recipient: req.user._id }, { donor: req.user._id }],
        });

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/**
 * DELETE /api/notifications/clear-all
 * Delete all read notifications for the current user
 */
router.delete("/clear-all", protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const result = await Notification.deleteMany({
            $or: [{ recipient: userId }, { donor: userId }],
            isRead: true,
        });

        res.json({ success: true, deletedCount: result.deletedCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;

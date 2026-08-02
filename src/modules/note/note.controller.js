import mongoose from 'mongoose';
import noteModel from './note.model.js';

const getUserId = (req) => req.user?._id || req.user?.userId || req.user?.id;

// 1. Create a Single Note
export const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = getUserId(req);

        const newNote = await noteModel.create({
            title,
            content,
            userId
        });

        return res.status(201).json({
            message: "Note created",
            note: newNote
        });
    } catch (error) {
        return res.status(400).json({
            message: "Failed to create note",
            error: error.message
        });
    }
};

// 2. Update a single Note by its id (PATCH)
export const updateNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const userId = getUserId(req);

        const note = await noteModel.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const updatedNote = await noteModel.findByIdAndUpdate(
            noteId,
            req.body,
            { returnDocument: 'after', runValidators: true }
        );

        return res.status(200).json({
            message: "updated",
            note: updatedNote
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 3. Replace the entire note document (PUT)
export const replaceNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const userId = getUserId(req);

        const note = await noteModel.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const replacedNote = await noteModel.findOneAndReplace(
            { _id: noteId },
            { ...req.body, userId },
            { returnDocument: 'after', runValidators: true }
        );

        return res.status(200).json({
            message: "replaced",
            note: replacedNote
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 4. Update title of all notes created by logged-in user
export const updateAllNotesTitle = async (req, res) => {
    try {
        const { title } = req.body;
        const userId = getUserId(req);

        const result = await noteModel.updateMany(
            { userId },
            { title },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "No note found" });
        }

        return res.status(200).json({ message: "All notes updated" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 5. Delete a single Note by its id
export const deleteNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const userId = getUserId(req);

        const note = await noteModel.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const deletedNote = await noteModel.findByIdAndDelete(noteId);

        return res.status(200).json({
            message: "Deleted",
            note: deletedNote
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 6. Retrieve a paginated list of notes sorted by createdAt desc
export const getPaginatedNotes = async (req, res) => {
    try {
        const userId = getUserId(req);
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const notes = await noteModel.find({ userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({ page, limit, notes });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 7. Get a note by its id
export const getNoteById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = getUserId(req);

        const note = await noteModel.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        return res.status(200).json(note);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 8. Get note for logged-in user by content
export const getNoteByContent = async (req, res) => {
    try {
        const { content } = req.query;
        const userId = getUserId(req);

        const notes = await noteModel.find({
            userId,
            content: { $regex: content || '', $options: 'i' }
        });

        if (!notes || notes.length === 0) {
            return res.status(404).json({ message: "No note found" });
        }

        return res.status(200).json(notes);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 9. Retrieve notes with user info (Populate email)
export const getNotesWithUser = async (req, res) => {
    try {
        const userId = getUserId(req);

        const notes = await noteModel.find({ userId })
            .select('title userId createdAt')
            .populate('userId', 'email');

        return res.status(200).json(notes);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 10. Aggregation: notes with user info and search by title
export const getNotesAggregate = async (req, res) => {
    try {
        const { title } = req.query;
        const userId = getUserId(req);

        const pipeline = [
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    ...(title ? { title: { $regex: title, $options: 'i' } } : {})
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $project: {
                    title: 1,
                    userId: 1,
                    createdAt: 1,
                    'user.name': 1,
                    'user.email': 1
                }
            }
        ];

        const notes = await noteModel.aggregate(pipeline);
        return res.status(200).json(notes);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// 11. Delete all notes for logged-in user
export const deleteAllNotes = async (req, res) => {
    try {
        const userId = getUserId(req);

        await noteModel.deleteMany({ userId });

        return res.status(200).json({ message: "Deleted" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};
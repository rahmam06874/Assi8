 import jwt from 'jsonwebtoken';
import userModel from './user.model.js';
 

// 1. Signup 
export const addUser = async (req, res) => {
    try {
        const { name, email, password, age, phone } = req.body;

        const isExist = await userModel.findOne({ email });
        if (isExist) {
            return res.status(400).json({ message: "Email already registered" });
        }

        const newUser = await userModel.create({
            name,
            email,
            password,
            age,
            phone
        });

        return res.status(201).json({ 
            message: "User registered successfully", 
            user: newUser 
        });

    } catch (error) {
        return res.status(500).json({ 
            message: "Server Error", 
            error: error.message 
        });
    }
};

// 2. Login 
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

const token = jwt.sign(
    { _id: user._id, userId: user._id, id: user._id }, 
    process.env.JWT_SECRET || 'secretKey'
);
        return res.status(200).json({ 
            message: "Login successful", 
            token,
            user 
        });

    } catch (error) {
        return res.status(500).json({ 
            message: "Server Error", 
            error: error.message 
        });
    }
};

import mongoose from 'mongoose';

// 3. Update User 
export const updateUser = async (req, res) => {
    try {
        const rawId = req.user?._id || req.user?.userId || req.user?.id;
        
        console.log("------------------------------------");
        console.log("Decoded Token Data:", req.user);
        console.log("Target User ID:", rawId);
        console.log("------------------------------------");

        if (!rawId) {
            return res.status(400).json({ message: "No user ID found in token" });
        }

        const userId = new mongoose.Types.ObjectId(rawId);

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            req.body,
            { returnDocument: 'after' } 
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found in database" });
        }

        return res.status(200).json({
            message: "User updated successfully",
            updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};
          
// 4. Delete User 
export const deleteUser = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.userId || req.user?.id;

        const deletedUser = await userModel.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ message: "User deleted" });

    } catch (error) {
        return res.status(500).json({ 
            message: "Server Error", 
            error: error.message 
        });
    }
};
// 5. Search Users 
export const searchUsers = async (req, res) => {
    try {
        const users = await userModel.find();
        return res.status(200).json({ message: "Success", users });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};
// 5. Get logged-in user data by his ID
export const getUser = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.userId || req.user?.id;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json(user);

    } catch (error) {
        return res.status(500).json({ 
            message: "Server Error", 
            error: error.message 
        });
    }
};

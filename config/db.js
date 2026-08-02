import mongoose from 'mongoose';

const dbConnection = () => {
    mongoose.connect('mongodb://127.0.0.1:27017/stickyNotesDB')
        .then(() => {
            console.log('Database connected successfully');
        })
        .catch((err) => {
            console.log('Database connection error:', err);
        });
};

export default dbConnection;
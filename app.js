import express from 'express';
import dbConnection from './config/db.js';
import userRouter from './src/modules/user/user.router.js';
import noteRouter from './src/modules/note/note.router.js';

const app = express();
app.use(express.json());

// 2. توصيل الداتابيز
dbConnection();

// 3. المسارات
app.use('/user', userRouter);
app.use('/notes', noteRouter);

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
import { Router } from 'express';
import { addUser, login, updateUser, deleteUser, searchUsers } from './user.controller.js';
import { auth } from '../../middleware/auth.js';

const userRouter = Router();

userRouter.post('/signup', addUser);
userRouter.post('/login', login);
userRouter.put('/update', auth, updateUser);
userRouter.delete('/', auth, deleteUser); 
userRouter.get('/', auth, searchUsers);   
userRouter.get('/', auth, getUser);
export default userRouter;

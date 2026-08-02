import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { 
    createNote, 
    updateNote, 
    replaceNote, 
    updateAllNotesTitle, 
    deleteNote, 
    getPaginatedNotes, 
    getNoteById, 
    getNoteByContent, 
    getNotesWithUser, 
    getNotesAggregate, 
    deleteAllNotes 
} from './note.controller.js';

const noteRouter = Router();

noteRouter.use(auth);

noteRouter.post('/', createNote);
noteRouter.patch('/all', updateAllNotesTitle);
noteRouter.get('/paginate-sort', getPaginatedNotes);
noteRouter.get('/note-by-content', getNoteByContent);
noteRouter.get('/note-with-user', getNotesWithUser);
noteRouter.get('/aggregate', getNotesAggregate);
noteRouter.delete('/', deleteAllNotes);

noteRouter.patch('/:noteId', updateNote);
noteRouter.put('/replace/:noteId', replaceNote);
noteRouter.delete('/:noteId', deleteNote);
noteRouter.get('/:id', getNoteById);

export default noteRouter;

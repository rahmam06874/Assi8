import { Schema, model } from 'mongoose';

const noteSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        validate: {
            validator: function (value) {
              
                return value !== value.toUpperCase();
            },
            message: 'Title must not be entirely uppercase'
        }
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true   
});

const noteModel = model('Note', noteSchema);
export default noteModel;

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password:{
        type: String,
        default: null,
    },
    firstName:{
        type: String,
        required: true
    },
    lastName: {
        type: String,
    },
    bestFriendName:{
        type: String
    },
    googleId: {
        type: String,
        sparse: true,
        unique: true
    }
});

const User = mongoose.model('User', userSchema);

export default User;
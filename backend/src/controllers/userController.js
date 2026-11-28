import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import cookieOptions from '../utils/cookieOptions.js';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


const registerUser = async (req, res) => {
    try {
        const { email, password, firstName, lastName, bestFriendName } = req.body;
        if (!email || !password || !firstName || !lastName || !bestFriendName) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'This email is already registered'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            bestFriendName
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: err.message
        })
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }


        const user = await User.findOne({ email: email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email is not registered'
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const payload = {
            id: user._id,
            email: user.email
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.cookie("accessToken", token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                userId: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                bestFriendName: user.bestFriendName
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Some unexpected error occurred',
            error: err.message
        })
    }
};

const googleLogin = async(req, res) => {
    try{
        const { credential } = req.body;

        if (!credential){
            return res.status(400).json({
                success: false,
                message: 'Google credential is required'
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        const {
            sub: googleId,
            email,
            email_verified,
            name,
            picture
        } = payload;

        if (!email || !email_verified){
            return res.status(401).json({
                message: 'Google email is not verified'
            });
        }

        let user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user){
            console.log(name);
            let nameArr = name.split(' ');
            console.log(nameArr);
            let lastName = "";
            if (nameArr.length>1){
                lastName = nameArr[nameArr.length-1];
            }
            console.log(lastName);
            nameArr.pop();
            console.log(nameArr);
            let firstName = nameArr.join(' ');
            console.log(firstName);
            user = await User.create({
                firstName,
                lastName,
                email: email.toLowerCase(),
                googleId
            });
        }
        else if (!user.googleId){
            user.googleId = googleId;
            await user.save();
        }

        const jwtPayload = {
            id: user._id,
            email: user.email
        };

        const token = jwt.sign(
            jwtPayload,
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.cookie("accessToken", token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                userId: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                bestFriendName: user.bestFriendName
            }
        });

    }
    catch (err){
        console.log(err);
        return res.status(500).json({
            success: false,
            message: 'Google authentication failed',
            error: err.message,
        })
    }
}

const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully',
            user: {
                userId: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bestFriendName: user.bestFriendName
            }
        })
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Error while fetching user profile',
            error: err.message
        })
    }
};

const logoutUser = async (req, res) => {
    try {
        res.clearCookie("accessToken", cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logout Successful"
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: "Some error occurred",
            error: err.message
        })
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { firstName, lastName, bestFriendName } = req.body;

        if (!firstName || !lastName || !bestFriendName) {
            return res.status(400).json({
                success: false,
                message: 'Fields cannot be left blank'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    firstName: firstName,
                    lastName: lastName,
                    bestFriendName: bestFriendName
                }
            },
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                firstName: firstName,
                lastName: lastName,
                bestFriendName: bestFriendName
            }
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: err.message
        })
    }
};

const changePassword = async (req, res) => {
    try {
        const { email, bestFriendName, password } = req.body;


        if (!email || !bestFriendName || !password) {
            return res.status(400).json({
                success: false,
                message: 'Fields cannot be left blank'
            });
        }

        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Email not registered'
            });
        }

        if (bestFriendName.trim().toLowerCase() == user.bestFriendName.trim().toLowerCase()) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            const updatedUser = await User.findByIdAndUpdate(
                user._id,
                {
                    $set: {
                        password: hashedPassword
                    }
                },
                { new: true, runValidators: true }
            );
            if (!updatedUser) {
                return res.status(500).json({
                    success: false,
                    message: 'Password update failed'
                });
            }
            return res.status(200).json({
                success: true,
                message: 'Password updated successfully'
            });
        }
        else {
            return res.status(400).json({
                success: false,
                message: 'Best friend name does not match'
            });
        }
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

export {
    registerUser,
    loginUser,
    googleLogin,
    getProfile,
    updateProfile,
    changePassword,
    logoutUser
};
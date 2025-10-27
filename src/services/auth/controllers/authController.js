import User from "../models/user"

export const createUser = async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        const accessToken = await 
        
        res.status(201).send({ message: 'User created', accessToken})
    } catch (error) {

    }
}
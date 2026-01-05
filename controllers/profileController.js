const User = require('../models/User');
const Category = require('../models/Category');
const Car = require('../models/Car');

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash -refreshToken').lean();
    const result = { user };

    if (req.user.role === 'admin') {
      const categories = await Category.find({ createdBy: req.user._id }).lean();
      const cars = await Car.find({ createdBy: req.user._id }).lean();
      result.added = { categories, cars };
    }

    res.json(result);
  } catch (err) { next(err); }
};
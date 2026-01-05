const Category = require('../models/Category');
const Car = require('../models/Car');
const { create, update } = require('../validators/categoryValidator');

exports.list = async (req, res, next) => {
  try {
    const cats = await Category.find().lean();
    res.json(cats);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Not found' });
    res.json(cat);
  } catch (err) { next(err); }
};

exports.getCarsByCategory = async (req, res, next) => {
  try {
    const cars = await Car.find({ category: req.params.id }).populate('category').lean();
    res.json(cars);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { error, value } = create.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const cat = await Category.create({ ...value, createdBy: req.user._id });
    res.status(201).json(cat);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { error, value } = update.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const cat = await Category.findByIdAndUpdate(req.params.id, value, { new: true });
    if (!cat) return res.status(404).json({ message: 'Not found' });
    res.json(cat);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
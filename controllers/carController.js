const Car = require('../models/Car');
const { create, update } = require('../validators/carValidator');

exports.list = async (req, res, next) => {
  try {
    const cars = await Car.find().populate('category').lean();
    res.json(cars);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id).populate('category');
    if (!car) return res.status(404).json({ message: 'Not found' });
    res.json(car);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { error, value } = create.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const car = await Car.create({ ...value, createdBy: req.user._id });
    res.status(201).json(car);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { error, value } = update.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const car = await Car.findByIdAndUpdate(req.params.id, value, { new: true });
    if (!car) return res.status(404).json({ message: 'Not found' });
    res.json(car);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
import Business from "../models/Business.js";


export const createBusiness = async (req, res) => {
  try {
    const existing = await Business.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(400).json({ message: "You already have a business" });
    }

    const { name, category, address, phone, openTime, closeTime } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Business name is required" });
    }

    const business = await Business.create({
      owner: req.user._id,
      name,
      category,
      address,
      phone,
      openTime,
      closeTime,
    });

    res.status(201).json(business);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find().sort({ createdAt: -1 });
    res.json(businesses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getMyBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) {
      return res.status(404).json({ message: "No business found" });
    }
    res.json(business);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }
    res.json(business);
  } catch (error) {
    res.status(404).json({ message: "Business not found" });
  }
};
import Business from "../models/Business.js";
import Service from "../models/Service.js";


export const createService = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) {
      return res.status(400).json({ message: "Create a business first" });
    }

    const { name, price, durationMinutes } = req.body;
    if (!name || price === undefined || !durationMinutes) {
      return res
        .status(400)
        .json({ message: "Name, price and durationMinutes are required" });
    }

    const service = await Service.create({
      business: business._id,
      name,
      price,
      durationMinutes,
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getServicesByBusiness = async (req, res) => {
  try {
    const services = await Service.find({ business: req.params.businessId });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
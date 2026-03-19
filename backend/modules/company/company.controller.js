const { Company, User, Group, Ledger } = require('../../models');

exports.createCompany = async (req, res) => {
  try {
    const { name, gstNumber, address, financialYearStart, userId } = req.body;
    const company = await Company.create({
      name,
      gstNumber,
      address,
      financialYearStart
    });
    
    if (userId) {
      const user = await User.findByPk(userId);
      if (user) await company.addUser(user);
    }
    
    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.findAll({
      include: [User],
      attributes: {
        include: [
          // Count of ledgers and groups
        ]
      }
    });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id, {
      include: [User]
    });
    if (!company) return res.status(404).json({ error: 'Company not found' });

    // Get counts
    const groupCount = await Group.count({ where: { CompanyId: company.id } });
    const ledgerCount = await Ledger.count({ where: { CompanyId: company.id } });

    res.json({
      ...company.toJSON(),
      groupCount,
      ledgerCount
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const { name, gstNumber, address, features } = req.body;
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found' });

    if (name) company.name = name;
    if (gstNumber) company.gstNumber = gstNumber;
    if (address) company.address = address;
    if (features) company.features = { ...company.features, ...features };

    await company.save();
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

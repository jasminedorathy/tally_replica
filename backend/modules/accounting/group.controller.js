const { Group, Company } = require('../../models');
const { standardGroups } = require('../../helpers/tallyGroups');

// Create a group under a company
exports.createGroup = async (req, res) => {
  try {
    const { companyId, name, nature, category, parentId } = req.body;
    const group = await Group.create({
      name,
      nature,
      category: category || 'Sub-Group',
      parent_id: parentId || null,
      CompanyId: companyId
    });
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all groups for a company (hierarchical)
exports.getGroups = async (req, res) => {
  try {
    const groups = await Group.findAll({
      where: { CompanyId: req.params.companyId },
      include: [{ model: Group, as: 'SubGroups' }],
      order: [['name', 'ASC']]
    });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Seed the 24 standard Tally groups for a company
exports.seedGroups = async (req, res) => {
  try {
    const { companyId } = req.params;

    // Check if groups already exist for this company
    const existing = await Group.count({ where: { CompanyId: companyId } });
    if (existing > 0) {
      return res.status(400).json({ error: 'Groups already initialized for this company.' });
    }

    // First pass: create primary groups (no parent)
    const primaryGroups = standardGroups.filter(g => !g.parent);
    const groupMap = {};

    for (const g of primaryGroups) {
      const created = await Group.create({
        name: g.name,
        nature: g.nature,
        category: 'Primary',
        CompanyId: companyId
      });
      groupMap[g.name] = created.id;
    }

    // Second pass: create sub-groups (with parent)
    const subGroups = standardGroups.filter(g => g.parent);
    for (const g of subGroups) {
      await Group.create({
        name: g.name,
        nature: g.nature,
        category: 'Sub-Group',
        parent_id: groupMap[g.parent] || null,
        CompanyId: companyId
      });
    }

    const allGroups = await Group.findAll({
      where: { CompanyId: companyId },
      order: [['nature', 'ASC'], ['name', 'ASC']]
    });

    res.status(201).json({ message: `${allGroups.length} groups created.`, groups: allGroups });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

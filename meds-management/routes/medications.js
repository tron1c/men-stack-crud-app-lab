const express = require('express');
const router = express.Router();
const Medication = require('../models/Medication');

// GET /medications - Index: Displays a list of all medications
router.get('/', async (req, res) => {
    try {
        const medications = await Medication.find().sort({ createdAt: -1 });
        res.render('index', { medications });
    } catch (error) {
        console.error('Error fetching medications:', error);
        res.status(500).send('Server Error');
    }
});

// GET /medications/new - New: Shows a form to create a new medication
router.get('/new', (req, res) => {
    // Pass empty medication object to avoid undefined errors
    res.render('new', { medication: {} });
});

// POST /medications - Create: Creates a new medication
router.post('/', async (req, res) => {
    try {
        // Validate required fields
        const { name, dosage, frequency, prescribedBy, startDate } = req.body;
        if (!name || !dosage || !frequency || !prescribedBy || !startDate) {
            return res.status(400).render('new', { 
                error: 'Please fill in all required fields.',
                medication: req.body 
            });
        }

        // Parse dates properly
        const medicationData = { ...req.body };
        if (medicationData.startDate) {
            medicationData.startDate = new Date(medicationData.startDate);
        }
        if (medicationData.endDate) {
            medicationData.endDate = new Date(medicationData.endDate);
        }
        // Convert isActive to boolean
        medicationData.isActive = medicationData.isActive === 'true';
        
        const medication = new Medication(medicationData);
        await medication.save();
        res.redirect('/medications');
    } catch (error) {
        console.error('Error creating medication:', error);
        res.status(400).render('new', { 
            error: 'Error creating medication. Please check your inputs.',
            medication: req.body 
        });
    }
});

// GET /medications/:id - Show: Displays a specific medication by its ID
router.get('/:id', async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);
        if (!medication) {
            return res.status(404).send('Medication not found');
        }
        res.render('show', { medication });
    } catch (error) {
        console.error('Error fetching medication:', error);
        res.status(500).send('Server Error');
    }
});

// GET /medications/:id/edit - Edit: Shows a form to edit an existing medication
router.get('/:id/edit', async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);
        if (!medication) {
            return res.status(404).send('Medication not found');
        }
        res.render('edit', { medication });
    } catch (error) {
        console.error('Error loading edit form:', error);
        res.status(500).send('Server Error');
    }
});

// PUT /medications/:id - Update: Updates a specific medication by its ID
router.put('/:id', async (req, res) => {
    try {
        // Validate required fields
        const { name, dosage, frequency, prescribedBy, startDate } = req.body;
        if (!name || !dosage || !frequency || !prescribedBy || !startDate) {
            const medication = await Medication.findById(req.params.id);
            return res.status(400).render('edit', { 
                error: 'Please fill in all required fields.',
                medication: { ...req.body, _id: req.params.id }
            });
        }

        // Parse dates properly
        const medicationData = { ...req.body };
        if (medicationData.startDate) {
            medicationData.startDate = new Date(medicationData.startDate);
        }
        if (medicationData.endDate) {
            medicationData.endDate = new Date(medicationData.endDate);
        }
        // Convert isActive to boolean
        medicationData.isActive = medicationData.isActive === 'true';
        
        const medication = await Medication.findByIdAndUpdate(
            req.params.id, 
            medicationData, 
            { new: true, runValidators: true }
        );
        if (!medication) {
            return res.status(404).send('Medication not found');
        }
        res.redirect(`/medications/${medication._id}`);
    } catch (error) {
        console.error('Error updating medication:', error);
        res.status(400).render('edit', { 
            error: 'Error updating medication. Please check your inputs.',
            medication: { ...req.body, _id: req.params.id }
        });
    }
});

// DELETE /medications/:id - Destroy: Deletes a specific medication by its ID
router.delete('/:id', async (req, res) => {
    try {
        const medication = await Medication.findByIdAndDelete(req.params.id);
        if (!medication) {
            return res.status(404).send('Medication not found');
        }
        res.redirect('/medications');
    } catch (error) {
        console.error('Error deleting medication:', error);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

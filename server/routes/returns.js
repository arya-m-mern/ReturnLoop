import express from 'express';
import Return from '../models/Return.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let returns;

    if (req.user.role === 'customer') {
      returns = await Return.find({
        customerEmail: req.user.email,
      }).sort({ createdAt: -1 });
    } else {
      returns = await Return.find().sort({ createdAt: -1 });
    }

    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post(
  '/',
  authorizeRoles('admin', 'staff', 'customer'),
  async (req, res) => {
    try {
      let returnData;
      if (req.user.role === 'customer') {
        returnData = {
          returnId: req.body.returnId,
          orderId: req.body.orderId,
          customerName: req.body.customerName,
          customerEmail: req.user.email,
          productName: req.body.productName,
          reason: req.body.reason,
          description: req.body.description,
        };
      } else {
        returnData = {
          ...req.body,
          customerEmail: req.body.customerEmail,
        };
      }

      const newReturn = await Return.create(returnData);

      res.status(201).json(newReturn);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

router.get('/:returnId', async (req, res) => {
  try {
    const searchValue = req.params.returnId.trim();

    const returnItem = await Return.findOne({
      $or: [{ returnId: searchValue }, { trackingId: searchValue }],
    });

    if (!returnItem) {
      return res.status(404).json({ message: 'Return not found' });
    }

    if (
      req.user.role === 'customer' &&
      returnItem.customerEmail.toLowerCase() !== req.user.email.toLowerCase()
    ) {
      return res.status(404).json({ message: 'Return not found' });
    }

    res.json(returnItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch(
  '/:returnId/status',
  authorizeRoles('admin', 'staff'),
  async (req, res) => {
    try {
      const updatedReturn = await Return.findOneAndUpdate(
        { returnId: req.params.returnId },
        { status: req.body.status },
        { new: true, runValidators: true }
      );

      if (!updatedReturn) {
        return res.status(404).json({ message: 'Return not found' });
      }

      res.json(updatedReturn);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

router.patch(
  '/:returnId/management',
  authorizeRoles('admin', 'staff'),
  async (req, res) => {
    try {
      const allowedFields = ['condition', 'inspectionStatus', 'refundStatus'];
      const updates = {};

      allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: 'No valid management updates provided.',
        });
      }

      const existingReturn = await Return.findOne({
        returnId: req.params.returnId,
      });

      if (!existingReturn) {
        return res.status(404).json({ message: 'Return not found' });
      }

      const nextInspectionStatus =
        updates.inspectionStatus ?? existingReturn.inspectionStatus;

      if (updates.refundStatus === 'Processing') {
        if (
          existingReturn.status !== 'Approved' ||
          existingReturn.pickupStatus !== 'Delivered' ||
          nextInspectionStatus !== 'Completed'
        ) {
          return res.status(400).json({
            message:
              'Return must be approved, delivered, and inspected before refund processing.',
          });
        }
      }

      if (updates.refundStatus === 'Completed') {
        if (existingReturn.refundStatus !== 'Processing') {
          return res.status(400).json({
            message: 'Refund must be processing before it can be completed.',
          });
        }
      }

      const updatedReturn = await Return.findOneAndUpdate(
        { returnId: req.params.returnId },
        { $set: updates },
        { new: true, runValidators: true }
      );

      res.json(updatedReturn);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

router.patch(
  '/:returnId/pickup',
  authorizeRoles('admin', 'staff'),
  async (req, res) => {
    try {
      const allowedFields = [
        'pickupStatus',
        'pickupDate',
        'deliveryDate',
        'pickupPartner',
        'pickupPersonName',
        'pickupPersonPhone',
        'deliveryPartner',
        'deliveryPersonName',
        'deliveryPersonPhone',
      ];

      const updates = {};

      allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      if (updates.pickupStatus === 'Scheduled') {
        const existingReturn = await Return.findOne({
          returnId: req.params.returnId,
        });

        if (!existingReturn) {
          return res.status(404).json({ message: 'Return not found' });
        }

        if (!existingReturn.trackingId) {
          updates.trackingId = `RL${Date.now()}`;
        }
      }

      if (updates.pickupStatus === 'Delivered' && !updates.deliveryDate) {
        updates.deliveryDate = new Date();
      }

      const updatedReturn = await Return.findOneAndUpdate(
        { returnId: req.params.returnId },
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!updatedReturn) {
        return res.status(404).json({ message: 'Return not found' });
      }

      res.json(updatedReturn);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

export default router;

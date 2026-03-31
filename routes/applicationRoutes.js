const express = require('express')
const authMiddleware = require('../middlewares/authMiddleware')
const router = express.Router()
const controller = require('../controllers/applicationController')


router.post('/' ,authMiddleware , controller.submitApplication )
router.get('/' , authMiddleware , controller.getAllApplications )
router.get('/:id',authMiddleware ,controller.getMyApplication) 
router.patch('/:id' , authMiddleware , controller.updateMyApplication)
router.delete('/:id' , authMiddleware , controller.deleteMyApplication)

module.exports = router

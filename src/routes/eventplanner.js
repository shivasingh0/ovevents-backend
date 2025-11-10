const express = require("express");
const router = express.Router();

const { eventplan , showAllEvent, updateClient,sendEmailApproved,sendEmailRejected} = require("../controllers/eventplan");


router.post("/event", eventplan);
router.get('/showAllEvent', showAllEvent);
router.put('/update/:id', updateClient)
router.post('/sendApproved/:id',sendEmailApproved)
router.post('/sendEmailRejected/:id',sendEmailRejected)


module.exports = router;



import express from 'express'
import * as indexController from "../controllers/indexController.js"
import * as donationController from "../controllers/donationController.js"
import * as noteController from "../controllers/noteController.js"
import * as mentorController from "../controllers/mentorController.js"
import * as sectionController from "../controllers/sectionController.js"
import * as heroController from "../controllers/heroController.js"
import * as teamStatsController from "../controllers/teamStatsController.js"
import * as tierController from "../controllers/tierController.js"
import * as robotController from "../controllers/robotController.js"
import * as invoiceController from "../controllers/invoiceController.js"
import * as mailingAddressController from "../controllers/mailingAddressController.js"
import * as historyController from "../controllers/historyController.js"
import * as authController from "../controllers/authController.js"
import requireAdmin from "../middleware/requireAdmin.js"
import { loginRateLimit } from "../middleware/loginRateLimit.js"

const indexRouter = express.Router()

// ------ AUTH -------- //
indexRouter.post('/login', loginRateLimit, authController.login)
indexRouter.get('/session', requireAdmin, authController.checkSession)


// ------ PUBLIC -------- //
indexRouter.get('/', indexController.test)
indexRouter.get('/sponsors', indexController.getAllSponsors)
indexRouter.get('/mentors', mentorController.getCurrentMentors)
indexRouter.get('/sections', sectionController.getVisibleSections)
indexRouter.get('/hero', heroController.getHero)
indexRouter.get('/team-stats', teamStatsController.getTeamStats)
indexRouter.get('/tiers', tierController.getTiers)
indexRouter.get('/robots', robotController.getVisibleRobots)
indexRouter.get('/robots/:slug', robotController.getRobotBySlug)
indexRouter.get('/mailing-address', mailingAddressController.getMailingAddress)


// ------ SPONSORS (admin only) -------- //
indexRouter.get('/admin/sponsors', requireAdmin, indexController.getAllSponsorsAdmin)
indexRouter.get('/admin/sponsors/:id', requireAdmin, indexController.getSponsorAdmin)
indexRouter.post('/sponsors', requireAdmin, indexController.createNewSponsor)
indexRouter.patch('/sponsors/:id', requireAdmin, indexController.updateSponsor)
indexRouter.delete('/sponsors/:id', requireAdmin, indexController.deleteSponsor)


// ------ DONATIONS (admin only) -------- //
indexRouter.post('/sponsors/:id/donations', requireAdmin, donationController.createDonation)
indexRouter.patch('/donations/:donationId', requireAdmin, donationController.updateDonation)
indexRouter.delete('/donations/:donationId', requireAdmin, donationController.deleteDonation)


// ------ NOTES (admin only) -------- //
indexRouter.post('/sponsors/:id/notes', requireAdmin, noteController.createNote)
indexRouter.patch('/notes/:noteId', requireAdmin, noteController.updateNote)
indexRouter.delete('/notes/:noteId', requireAdmin, noteController.deleteNote)


// ------ MENTORS (admin only) -------- //
indexRouter.get('/admin/mentors', requireAdmin, mentorController.getAllMentorsAdmin)
indexRouter.get('/admin/mentors/:id', requireAdmin, mentorController.getMentorAdmin)
indexRouter.post('/mentors', requireAdmin, mentorController.createMentor)
indexRouter.patch('/mentors/:id', requireAdmin, mentorController.updateMentor)
indexRouter.delete('/mentors/:id', requireAdmin, mentorController.deleteMentor)


// ------ SECTIONS (admin only) -------- //
indexRouter.get('/admin/sections', requireAdmin, sectionController.getAllSectionsAdmin)
indexRouter.get('/admin/sections/:id', requireAdmin, sectionController.getSectionAdmin)
indexRouter.post('/sections', requireAdmin, sectionController.createSection)
indexRouter.put('/sections/order', requireAdmin, sectionController.reorderSections)
indexRouter.patch('/sections/:id', requireAdmin, sectionController.updateSection)
indexRouter.delete('/sections/:id', requireAdmin, sectionController.deleteSection)


// ------ HERO (admin only) -------- //
indexRouter.patch('/hero', requireAdmin, heroController.updateHero)
indexRouter.patch('/team-stats', requireAdmin, teamStatsController.updateTeamStats)


// ------ MAILING ADDRESS (admin only) -------- //
indexRouter.get('/admin/mailing-address', requireAdmin, mailingAddressController.getMailingAddressAdmin)
indexRouter.patch('/mailing-address', requireAdmin, mailingAddressController.updateMailingAddress)


// ------ SPONSOR TIERS (admin only) -------- //
indexRouter.patch('/tiers/:id', requireAdmin, tierController.updateTier)



// ------ ROBOTS (admin only) -------- //
indexRouter.get('/admin/robots', requireAdmin, robotController.getAllRobotsAdmin)
indexRouter.get('/admin/robots/:id', requireAdmin, robotController.getRobotAdmin)
indexRouter.post('/robots', requireAdmin, robotController.createRobot)
indexRouter.patch('/robots/:id', requireAdmin, robotController.updateRobot)
indexRouter.delete('/robots/:id', requireAdmin, robotController.deleteRobot)


// ------ INVOICES (admin only) -------- //
indexRouter.get('/admin/invoices', requireAdmin, invoiceController.getInvoices)
indexRouter.get('/admin/invoices/:id', requireAdmin, invoiceController.getInvoice)
indexRouter.post('/admin/invoices', requireAdmin, invoiceController.createInvoice)
indexRouter.patch('/admin/invoices/:id', requireAdmin, invoiceController.updateInvoice)
indexRouter.post('/admin/invoices/:id/pay', requireAdmin, invoiceController.markPaid)
indexRouter.post('/admin/invoices/:id/unpay', requireAdmin, invoiceController.markUnpaid)
indexRouter.post('/admin/invoices/:id/void', requireAdmin, invoiceController.voidInvoice)

// ------ CHANGE HISTORY (admin only) -------- //
indexRouter.get('/admin/history', requireAdmin, historyController.getHistory)
indexRouter.post('/admin/history/:id/restore', requireAdmin, historyController.restoreChange)


export default indexRouter

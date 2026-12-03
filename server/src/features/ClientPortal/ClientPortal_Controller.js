import ClientPortalService from "./ClientPortal_Service.js";
import { sendError } from "../../../utils/errorResponse.js";
import {
  CLIENT_TOKEN_COOKIE,
  CLIENT_TOKEN_COOKIE_OPTIONS,
} from "../../middleware/is-client-auth.js";

const clientPortalService = new ClientPortalService();

// Same security properties as the staff session cookie (see app.js) —

export default class ClientPortalController {
  async loginWithGoogle(req, res) {
    try {
      const { credential } = req.body;
      if (!credential) {
        return res.status(400).json({ message: "Missing Google credential" });
      }
      // No session yet either way: a first-time client gets the registration
      // step, a known one gets the emailed sign-in code (verifyOtp below).
      res.json(await clientPortalService.loginWithGoogle(credential));
    } catch (error) {
      console.log("Error on Controller loginWithGoogle function");
      sendError(res, error, "Could not sign in with Google. Please try again.");
    }
  }

  async registerWithGoogle(req, res) {
    try {
      // Creates the client record, then emails the sign-in code.
      res.status(201).json(await clientPortalService.registerWithGoogle(req.body));
    } catch (error) {
      console.log("Error on Controller registerWithGoogle function");
      sendError(res, error, "Could not complete registration. Please try again.");
    }
  }

  // The right code is the only way to get the session cookie.
  async verifyOtp(req, res) {
    try {
      const { token, client } = await clientPortalService.verifyOtp(req.body);
      // Deliberately NOT echoing the token back in the body — an httpOnly
      // cookie the browser stores for us defeats the purpose if the JSON
      // response then hands the same token to page JS anyway.
      res.cookie(CLIENT_TOKEN_COOKIE, token, CLIENT_TOKEN_COOKIE_OPTIONS);
      res.json({ client });
    } catch (error) {
      console.log("Error on Controller verifyOtp function");
      sendError(res, error, "Could not verify your code. Please try again.");
    }
  }

  async resendOtp(req, res) {
    try {
      res.json(await clientPortalService.resendOtp(req.body));
    } catch (error) {
      console.log("Error on Controller resendOtp function");
      sendError(res, error, "Could not send a new code. Please try again.");
    }
  }

  async logout(req, res) {
    res.clearCookie(CLIENT_TOKEN_COOKIE, CLIENT_TOKEN_COOKIE_OPTIONS);
    res.json({ message: "Logged out" });
  }

  async getMe(req, res) {
    try {
      const client = await clientPortalService.getMe(req.clientUser.client_id);
      res.json(client);
    } catch (error) {
      console.log("Error on Controller getMe function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async updateMyPicture(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image uploaded" });
      }
      const client_picture = await clientPortalService.updateMyPicture(
        req.clientUser.client_id,
        req.file.path,
      );
      res.json({ client_picture });
    } catch (error) {
      console.log("Error on Controller updateMyPicture function");
      sendError(res, error, "Failed to update profile picture.");
    }
  }

  async getMyAppointments(req, res) {
    try {
      const {
        page,
        limit,
        search,
        appointment_status_name,
      } = req.query;
      const result = await clientPortalService.getMyAppointments({
        client_id: req.clientUser.client_id,
        page,
        limit,
        search,
        filters: { appointment_status_name },
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller getMyAppointments function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPayments(req, res) {
    try {
      const { page, limit, search } = req.query;
      const result = await clientPortalService.getMyPayments({
        client_id: req.clientUser.client_id,
        page,
        limit,
        search,
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller getMyPayments function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPaymentReceipt(req, res) {
    try {
      const receipt = await clientPortalService.getMyPaymentReceipt({
        payment_id: req.params.id,
        client_id: req.clientUser.client_id,
      });
      res.json(receipt);
    } catch (error) {
      console.log("Error on Controller getMyPaymentReceipt function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPets(req, res) {
    try {
      const { page, limit, search } = req.query;
      const result = await clientPortalService.getMyPets({
        client_id: req.clientUser.client_id,
        page,
        limit,
        search,
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller getMyPets function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPet(req, res) {
    try {
      const pet = await clientPortalService.getMyPet({
        pets_id: req.params.pets_id,
        client_id: req.clientUser.client_id,
      });
      res.json(pet);
    } catch (error) {
      console.log("Error on Controller getMyPet function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async editMyPet(req, res) {
    try {
      const {
        pets_name,
        breed,
        is_spayed_neutered,
        date_of_birth,
        weight_kg,
        species_id,
        gender_id,
        allergies,
        medical_conditions,
        temperament,
      } = req.body;
      const pet = await clientPortalService.editMyPet({
        pets_id: req.params.pets_id,
        client_id: req.clientUser.client_id,
        pets_name,
        breed,
        is_spayed_neutered,
        date_of_birth,
        weight_kg,
        species_id,
        gender_id,
        allergies,
        medical_conditions,
        temperament,
      });
      res.json(pet);
    } catch (error) {
      console.log("Error on Controller editMyPet function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPetHistory(req, res) {
    try {
      const history = await clientPortalService.getMyPetHistory({
        pets_id: req.params.pets_id,
        client_id: req.clientUser.client_id,
      });
      res.json(history);
    } catch (error) {
      console.log("Error on Controller getMyPetHistory function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getMyPetMedicalRecords(req, res) {
    try {
      const records = await clientPortalService.getMyPetMedicalRecords({
        pets_id: req.params.pets_id,
        client_id: req.clientUser.client_id,
      });
      res.json(records);
    } catch (error) {
      console.log("Error on Controller getMyPetMedicalRecords function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async addMyPet(req, res) {
    try {
      const {
        pets_name,
        breed,
        is_spayed_neutered,
        date_of_birth,
        weight_kg,
        species_id,
        gender_id,
        allergies,
        medical_conditions,
        temperament,
      } = req.body;
      const pet = await clientPortalService.addMyPet({
        client_id: req.clientUser.client_id,
        pets_name,
        breed,
        is_spayed_neutered,
        date_of_birth,
        weight_kg,
        species_id,
        gender_id,
        allergies,
        medical_conditions,
        temperament,
      });
      res.status(201).json(pet);
    } catch (error) {
      console.log("Error on Controller addMyPet function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  // Public (landing page): the active service catalog, display fields only —
  // no staff names, role settings or audit columns.
  async getBreeds(req, res) {
    try {
      res.json(await clientPortalService.getBreeds());
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getPublicProducts(req, res) {
    try {
      res.json(await clientPortalService.getPublicProducts());
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getPublicFeedback(req, res) {
    try {
      res.json(await clientPortalService.getPublicFeedback());
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async submitFeedback(req, res) {
    try {
      const feedback = await clientPortalService.submitFeedback({
        ...req.body,
        feedback_image: req.file?.path ?? null,
        appointment_id: req.params.appointment_id,
        client_id: req.clientUser.client_id,
      });
      res.status(201).json(feedback);
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getPublicServices(req, res) {
    try {
      const services = await clientPortalService.selectAppointmentServices();
      res.json(
        services.map((s) => ({
          appointment_services_id: s.appointment_services_id,
          appointment_services: s.appointment_services,
          category_id: s.category_id,
          category_name: s.category_name,
          description: s.description,
          duration_minutes: s.duration_minutes,
          service_price: s.service_price,
          grooming_tiers: s.grooming_tiers,
          service_image: s.service_image,
        })),
      );
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getClinicSchedule(req, res) {
    try {
      const { start_date, end_date } = req.query;
      const result = await clientPortalService.getClinicSchedule({
        start_date,
        end_date,
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller getClinicSchedule function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getStaffBookedSlots(req, res) {
    try {
      const { assigned_staff_id, appointment_date } = req.query;
      const result = await clientPortalService.getStaffBookedSlots({
        assigned_staff_id,
        appointment_date,
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller getStaffBookedSlots function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async selectSpecies(req, res) {
    try {
      const species = await clientPortalService.selectSpecies();
      res.json(species);
    } catch (error) {
      console.log("Error on Controller selectSpecies function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async selectGender(req, res) {
    try {
      const gender = await clientPortalService.selectGender();
      res.json(gender);
    } catch (error) {
      console.log("Error on Controller selectGender function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async selectAppointmentServices(req, res) {
    try {
      const services = await clientPortalService.selectAppointmentServices();
      res.json(services);
    } catch (error) {
      console.log("Error on Controller selectAppointmentServices function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async selectStaff(req, res) {
    try {
      const staff = await clientPortalService.selectStaff();
      res.json(staff);
    } catch (error) {
      console.log("Error on Controller selectStaff function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getStaffReviews(req, res) {
    try {
      const staff_id = Number(req.params.users_id);
      if (!Number.isInteger(staff_id) || staff_id <= 0) {
        return res.status(400).json({ message: "Invalid staff ID" });
      }
      res.json(await clientPortalService.getStaffReviews(staff_id));
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async cancelMyUnpaidAppointment(req, res) {
    try {
      const result = await clientPortalService.cancelMyUnpaidAppointment({
        appointment_id: req.params.appointment_id,
        client_id: req.clientUser.client_id,
      });
      res.json(result);
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async bookAppointment(req, res) {
    try {
      const {
        pets_id,
        appointment_services_id,
        assigned_staff_id,
        appointment_date,
        start_time,
        notes,
      } = req.body;
      const appointment = await clientPortalService.bookAppointment({
        client_id: req.clientUser.client_id,
        pets_id,
        appointment_services_id,
        assigned_staff_id,
        appointment_date,
        start_time,
        notes,
      });
      res.status(201).json(appointment);
    } catch (error) {
      console.log("Error on Controller bookAppointment function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async submitPaymentProof(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No payment screenshot uploaded" });
      }
      const { gcash_reference_number, amount_paid } = req.body;
      const payment = await clientPortalService.submitPaymentProof({
        payment_id: req.params.id,
        client_id: req.clientUser.client_id,
        gcash_reference_number,
        amount_paid,
        payment_proof_image: req.file.path,
      });
      res.json(payment);
    } catch (error) {
      console.log("Error on Controller submitPaymentProof function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  // Several pets / services / times in one booking.
  async bookAppointmentGroup(req, res) {
    try {
      const result = await clientPortalService.bookAppointmentGroup({
        client_id: req.clientUser.client_id,
        items: req.body.items,
      });
      res.status(201).json(result);
    } catch (error) {
      console.log("Error on Controller bookAppointmentGroup function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  // One GCash proof for every item of a group booking.
  async submitGroupPaymentProof(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No payment screenshot uploaded" });
      }
      const { gcash_reference_number, amount_paid } = req.body;
      const result = await clientPortalService.submitGroupPaymentProof({
        booking_group: req.params.booking_group,
        client_id: req.clientUser.client_id,
        gcash_reference_number,
        amount_paid,
        payment_proof_image: req.file.path,
      });
      res.json(result);
    } catch (error) {
      console.log("Error on Controller submitGroupPaymentProof function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async cancelMyUnpaidGroup(req, res) {
    try {
      res.json(
        await clientPortalService.cancelMyUnpaidGroup({
          booking_group: req.params.booking_group,
          client_id: req.clientUser.client_id,
        }),
      );
    } catch (error) {
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }

  async getGcashQrCode(req, res) {
    try {
      const settings = await clientPortalService.getGcashQrCode();
      res.json(settings);
    } catch (error) {
      console.log("Error on Controller getGcashQrCode function");
      sendError(res, error, "Something went wrong. Please try again.");
    }
  }
}

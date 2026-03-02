import Donation from "../model/Donation.js";
import User from "../model/User.js";

export const generateCertificate = async (donationId) => {
  const donation = await Donation.findById(donationId)
    .populate("donor", "name email bloodGroup phone")
    .populate("hospital", "name address");

  if (!donation) {
    throw new Error("Donation not found");
  }

  const certificateId = `CERT-${donation._id.toString().slice(-8).toUpperCase()}`;
  const donationDate = new Date(donation.donationDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const certificate = {
    certificateId,
    donor: {
      name: donation.donor.name,
      bloodGroup: donation.bloodGroup,
    },
    hospital: donation.hospital?.name || "RescueAI Partner Hospital",
    donationDate,
    units: donation.units,
    issuedAt: new Date(),
  };

  return certificate;
};

export default generateCertificate;

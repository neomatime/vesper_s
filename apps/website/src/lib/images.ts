/**
 * Website imagery, statically imported so Next.js knows dimensions and generates blur
 * placeholders. Sources: approved VESPER S artwork in /public/assets (repository root),
 * converted by apps/website/scripts/prepare-images.mjs.
 */
import authWorkerPortrait from '../../public/images/auth-worker-portrait.webp';
import ctaEmeraldRock from '../../public/images/cta-emerald-rock.webp';
import heroWorkerTruck from '../../public/images/hero-worker-truck.webp';
import mockupLaptopOverview from '../../public/images/mockup-laptop-overview.webp';
import mockupLaptopPhoneOverview from '../../public/images/mockup-laptop-phone-overview.webp';
import mockupPhoneJobs from '../../public/images/mockup-phone-jobs.webp';
import serviceVehicleDiagonal from '../../public/images/service-vehicle-diagonal.webp';
import truckDiagonalRight from '../../public/images/truck-diagonal-right.webp';
import truckDustDiagonal from '../../public/images/truck-dust-diagonal.webp';
import workerTruckWide from '../../public/images/worker-truck-wide.webp';
import workerTruckDiagonal from '../../public/images/worker-truck-diagonal.webp';
import technicianMachinery from '../../public/images/technician-machinery.webp';
import miningPitSunset from '../../public/images/mining-pit-sunset.webp';

export const images = {
  workerTruckDiagonal: {
    src: workerTruckDiagonal,
    alt: 'Mining service technician looking up at an open-pit mine, with a haul truck behind',
  },
  technicianMachinery: {
    src: technicianMachinery,
    alt: 'Technician in a hard hat and gloves servicing hydraulic components on heavy mining equipment',
  },
  miningPitSunset: {
    src: miningPitSunset,
    alt: 'Terraced open-pit mine walls lit by the setting sun',
  },
  heroWorkerTruck: {
    src: heroWorkerTruck,
    alt: 'Mining technician in a hard hat and high-visibility workwear at an open-pit mine, with a haul truck behind',
  },
  workerTruckWide: {
    src: workerTruckWide,
    alt: 'Mining service technician looking across an open-pit mine as a haul truck passes',
  },
  authWorkerPortrait: {
    src: authWorkerPortrait,
    alt: 'Mining technician in protective gear at an open-pit mine',
  },
  truckDustDiagonal: {
    src: truckDustDiagonal,
    alt: 'Haul truck driving through dust on a mine road',
  },
  serviceVehicleDiagonal: {
    src: serviceVehicleDiagonal,
    alt: 'Field service vehicle with an open tool body parked at a mine site',
  },
  truckDiagonalRight: {
    src: truckDiagonalRight,
    alt: 'Haul truck on a mine road beneath terraced pit walls',
  },
  ctaEmeraldRock: { src: ctaEmeraldRock, alt: '' },
  mockupLaptopPhoneOverview: {
    src: mockupLaptopPhoneOverview,
    alt: "VESPER S on a laptop showing the operations overview and service workflow, beside the mobile app showing a technician's jobs for today",
  },
  mockupLaptopOverview: {
    src: mockupLaptopOverview,
    alt: 'VESPER S web app showing open requests, active work orders, SLA risk and the request-to-dispatch service workflow',
  },
  mockupPhoneJobs: {
    src: mockupPhoneJobs,
    alt: "VESPER S mobile app showing a technician's jobs for today",
  },
} as const;

export type ImageKey = keyof typeof images;

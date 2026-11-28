/**
 * Website imagery, statically imported so Next.js knows dimensions and generates blur
 * placeholders. Sources: approved VESPER S artwork in /public/assets (repository root),
 * converted by apps/website/scripts/prepare-images.mjs.
 */
import authWorkerPortrait from '../../public/images/auth-worker-portrait.webp';
import ctaEmeraldRock from '../../public/images/cta-emerald-rock.webp';
import heroWorkerTruck from '../../public/images/hero-worker-truck.webp';
import mockupLaptopDashboard from '../../public/images/mockup-laptop-dashboard.webp';
import mockupLaptopWorkflow from '../../public/images/mockup-laptop-workflow.webp';
import mockupPhoneJobs from '../../public/images/mockup-phone-jobs.webp';
import serviceVehicleDiagonal from '../../public/images/service-vehicle-diagonal.webp';
import truckDiagonalRight from '../../public/images/truck-diagonal-right.webp';
import truckDustDiagonal from '../../public/images/truck-dust-diagonal.webp';
import workerTruckWide from '../../public/images/worker-truck-wide.webp';

export const images = {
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
  mockupLaptopDashboard: {
    src: mockupLaptopDashboard,
    alt: 'VESPER S web app operations overview showing open requests, active work orders, SLA risk and the service workflow',
  },
  mockupLaptopWorkflow: {
    src: mockupLaptopWorkflow,
    alt: 'VESPER S web app showing the operations overview and the request-to-close service workflow',
  },
  mockupPhoneJobs: {
    src: mockupPhoneJobs,
    alt: "VESPER S mobile app showing a technician's jobs for today",
  },
} as const;

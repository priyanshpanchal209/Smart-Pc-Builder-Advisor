// Hardware Compatibility, Clearance and Power Calculator Engine
window.CompatibilityEngine = {
  
  /**
   * Evaluates the entire build and calculates compatibility, power metrics, and clearance
   * @param {Object} selectedIds - Map of category -> componentId (e.g. { cpu: 'cpu-amd-7800x3d', ... })
   * @returns {Object} Comprehensive validation results
   */
  evaluateBuild(selectedIds) {
    const components = window.PC_COMPONENTS;
    const cpu = selectedIds.cpu ? components.cpu.find(c => c.id === selectedIds.cpu) : null;
    const motherboard = selectedIds.motherboard ? components.motherboard.find(c => c.id === selectedIds.motherboard) : null;
    const gpu = selectedIds.gpu ? components.gpu.find(c => c.id === selectedIds.gpu) : null;
    const ram = selectedIds.ram ? components.ram.find(c => c.id === selectedIds.ram) : null;
    const storage = selectedIds.storage ? components.storage.find(c => c.id === selectedIds.storage) : null;
    const cooler = selectedIds.cooler ? components.cooler.find(c => c.id === selectedIds.cooler) : null;
    const psu = selectedIds.psu ? components.psu.find(c => c.id === selectedIds.psu) : null;
    const pcCase = selectedIds.case ? components.case.find(c => c.id === selectedIds.case) : null;

    const issues = [];
    let isFullyCompatible = true;

    // 1. CPU vs Motherboard Socket Verification
    if (cpu && motherboard) {
      if (cpu.socket !== motherboard.socket) {
        isFullyCompatible = false;
        issues.push({
          type: 'error',
          code: 'SOCKET_MISMATCH',
          title: 'Incompatible CPU Socket',
          message: `${cpu.name} uses ${cpu.socket} socket, which is physically incompatible with ${motherboard.name} (${motherboard.socket}).`,
          affected: ['cpu', 'motherboard']
        });
      } else {
        issues.push({
          type: 'success',
          code: 'SOCKET_MATCH',
          title: 'Socket Match Confirmed',
          message: `Both CPU and Motherboard utilize the ${cpu.socket} socket platform.`,
          affected: ['cpu', 'motherboard']
        });
      }
    }

    // 2. RAM Memory Generation vs Motherboard
    if (ram && motherboard) {
      if (ram.memoryType !== motherboard.memoryType) {
        isFullyCompatible = false;
        issues.push({
          type: 'error',
          code: 'RAM_GEN_MISMATCH',
          title: 'RAM Generation Mismatch',
          message: `${ram.name} is ${ram.memoryType}, but ${motherboard.name} strictly requires ${motherboard.memoryType} memory.`,
          affected: ['ram', 'motherboard']
        });
      } else {
        issues.push({
          type: 'success',
          code: 'RAM_MATCH',
          title: 'Memory Type Validated',
          message: `${ram.memoryType} high-speed memory is 100% compatible with motherboard DIMM architecture.`,
          affected: ['ram', 'motherboard']
        });
      }
    }

    // 3. Motherboard Form Factor vs Case
    if (motherboard && pcCase) {
      if (pcCase.formFactorSupport && !pcCase.formFactorSupport.includes(motherboard.formFactor)) {
        isFullyCompatible = false;
        issues.push({
          type: 'error',
          code: 'FORM_FACTOR_MISMATCH',
          title: 'Motherboard Size Exceeds Case Support',
          message: `${motherboard.name} (${motherboard.formFactor}) cannot mount inside ${pcCase.name}, which supports [${pcCase.formFactorSupport.join(', ')}].`,
          affected: ['motherboard', 'case']
        });
      } else {
        issues.push({
          type: 'success',
          code: 'FORM_FACTOR_OK',
          title: 'Chassis Form Factor Clearance',
          message: `${pcCase.name} natively accommodates ${motherboard.formFactor} motherboards.`,
          affected: ['motherboard', 'case']
        });
      }
    }

    // 4. GPU Length vs Case Max GPU Clearance
    if (gpu && pcCase) {
      if (gpu.lengthMm && pcCase.maxGpuLengthMm && gpu.lengthMm > pcCase.maxGpuLengthMm) {
        isFullyCompatible = false;
        issues.push({
          type: 'error',
          code: 'GPU_LENGTH_EXCEEDED',
          title: 'GPU Length Clearance Hazard',
          message: `${gpu.name} length (${gpu.lengthMm}mm) exceeds ${pcCase.name} max GPU clearance (${pcCase.maxGpuLengthMm}mm).`,
          affected: ['gpu', 'case']
        });
      } else {
        const remainingMm = pcCase.maxGpuLengthMm - gpu.lengthMm;
        issues.push({
          type: 'success',
          code: 'GPU_CLEARANCE_OK',
          title: 'GPU Length Fit Confirmed',
          message: `${gpu.lengthMm}mm card fits inside ${pcCase.name} with ${remainingMm}mm of front intake clearance.`,
          affected: ['gpu', 'case']
        });
      }
    }

    // 5. Cooler Height / Clearance vs Case
    if (cooler && pcCase) {
      if (cooler.type.includes('Air') && cooler.heightMm && pcCase.maxCoolerHeightMm) {
        if (cooler.heightMm > pcCase.maxCoolerHeightMm) {
          isFullyCompatible = false;
          issues.push({
            type: 'error',
            code: 'COOLER_HEIGHT_EXCEEDED',
            title: 'Air Cooler Too Tall for Side Glass',
            message: `${cooler.name} height (${cooler.heightMm}mm) exceeds side glass clearance (${pcCase.maxCoolerHeightMm}mm).`,
            affected: ['cooler', 'case']
          });
        }
      }
    }

    // 6. Power Consumption & PSU Headroom Calculation
    const baselineWatts = 65; // Motherboard chipset, RGB, NVMe drives, fans, pump
    const cpuWatts = cpu ? cpu.tdp : 0;
    const gpuWatts = gpu ? gpu.tdp : 0;
    const totalEstimatedDraw = cpuWatts + gpuWatts + baselineWatts;
    
    // Recommended PSU capacity (Estimated peak + 35% safety margin, rounded to 50W)
    let recommendedPsuWatts = Math.ceil((totalEstimatedDraw * 1.35) / 50) * 50;
    if (gpu && gpu.recommendedPsu && gpu.recommendedPsu > recommendedPsuWatts) {
      recommendedPsuWatts = gpu.recommendedPsu;
    }
    if (recommendedPsuWatts < 550) recommendedPsuWatts = 550;

    const selectedPsuWatts = psu ? psu.wattage : 0;
    let psuStatus = 'neutral'; // 'safe', 'warning', 'critical', 'neutral'
    let psuHeadroomPercent = 0;

    if (psu) {
      psuHeadroomPercent = Math.round(((selectedPsuWatts - totalEstimatedDraw) / selectedPsuWatts) * 100);
      if (selectedPsuWatts < totalEstimatedDraw) {
        isFullyCompatible = false;
        psuStatus = 'critical';
        issues.push({
          type: 'error',
          code: 'PSU_INSUFFICIENT',
          title: 'Severe Power Supply Deficit',
          message: `Estimated draw is ${totalEstimatedDraw}W, but the selected PSU is only ${selectedPsuWatts}W. The PC will trip over-current protection under gaming loads.`,
          affected: ['psu', 'gpu', 'cpu']
        });
      } else if (selectedPsuWatts < recommendedPsuWatts) {
        psuStatus = 'warning';
        issues.push({
          type: 'warning',
          code: 'PSU_TIGHT_MARGIN',
          title: 'Slim Power Headroom',
          message: `The ${selectedPsuWatts}W PSU handles the ${totalEstimatedDraw}W load, but recommended safety capacity is ${recommendedPsuWatts}W for transient power spikes.`,
          affected: ['psu']
        });
      } else {
        psuStatus = 'safe';
        issues.push({
          type: 'success',
          code: 'PSU_OPTIMAL',
          title: 'Clean Power Delivery Headroom',
          message: `${selectedPsuWatts}W provides healthy ${psuHeadroomPercent}% headroom above full sustained system load (${totalEstimatedDraw}W).`,
          affected: ['psu']
        });
      }
    }

    // 7. Cost & Completion Summary
    const categories = ['cpu', 'motherboard', 'gpu', 'ram', 'storage', 'cooler', 'psu', 'case'];
    let totalCost = 0;
    let filledCount = 0;
    const selectedList = [];

    categories.forEach(cat => {
      const compId = selectedIds[cat];
      if (compId && components[cat]) {
        const item = components[cat].find(c => c.id === compId);
        if (item) {
          totalCost += item.price;
          filledCount++;
          selectedList.push({ category: cat, ...item });
        }
      }
    });

    const completionPercent = Math.round((filledCount / categories.length) * 100);

    // Compute Overall Health Score (0 - 100)
    let score = 100;
    if (!isFullyCompatible) score -= 40;
    const errorCount = issues.filter(i => i.type === 'error').length;
    const warningCount = issues.filter(i => i.type === 'warning').length;
    score -= (errorCount * 25) + (warningCount * 10);
    if (score < 0) score = 0;

    return {
      isCompatible: isFullyCompatible && errorCount === 0,
      score,
      issues,
      power: {
        totalEstimatedDraw,
        cpuWatts,
        gpuWatts,
        baselineWatts,
        recommendedPsuWatts,
        selectedPsuWatts,
        psuHeadroomPercent,
        psuStatus
      },
      summary: {
        totalCost: Math.round(totalCost * 100) / 100,
        filledCount,
        totalSlots: categories.length,
        completionPercent,
        selectedList
      }
    };
  },

  /**
   * Check if a specific component is compatible with the already selected components in the build
   */
  checkSingleComponent(category, component, currentBuild) {
    const testBuild = { ...currentBuild, [category]: component.id };
    const evalResult = this.evaluateBuild(testBuild);
    
    // Find issues specifically tagging this category
    const relevantErrors = evalResult.issues.filter(i => i.type === 'error' && i.affected && i.affected.includes(category));
    const relevantWarnings = evalResult.issues.filter(i => i.type === 'warning' && i.affected && i.affected.includes(category));

    if (relevantErrors.length > 0) {
      return {
        status: 'incompatible',
        badgeText: 'Incompatible',
        reason: relevantErrors[0].message
      };
    } else if (relevantWarnings.length > 0) {
      return {
        status: 'warning',
        badgeText: 'Notice',
        reason: relevantWarnings[0].message
      };
    } else {
      return {
        status: 'compatible',
        badgeText: 'Compatible',
        reason: 'Fully compatible with current selection'
      };
    }
  }
};

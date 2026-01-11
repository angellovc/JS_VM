

const MemoryMapper = () => {

    const regions = []

    const map = (device, start, end, remap = true) => {
        const region = {
            device,
            start,
            end,
            remap
        }
        regions.unshift(region);

        return () => {
            regions = regions.filter(r => r !== region);
        }
    }

    const findRegion = (address) => {
        const region = regions.find(r => address >= r.start && address <= r.end);
        if (!region) {
            throw new Error(`No memory region found for address ${address}`);
        }
        return region;
    }

    const getFinalAddress = (region, address) => {
        return region.remap ? address - region.start : address;
    }

    const getUint16 = (address) => {
        const region = findRegion(address);
        const finalAddress = getFinalAddress(region, address)
        return region.device.getUint16(finalAddress);
    }

    const getUint8 = (address) => {
        const region = findRegion(address);
        const finalAddress = getFinalAddress(region, address)
        return region.device.getUint8(finalAddress);
    }

    const setUint16 = (address, value) => {
        const region = findRegion(address);
        const finalAddress = getFinalAddress(region, address)
        region.device.setUint16(finalAddress, value);
    }

    const setUint8 = (address, value) => {
        const region = findRegion(address);
        const finalAddress = getFinalAddress(region, address)
        region.device.setUnit8(finalAddress, value);
    }

    return {
        getUint16,
        getUint8,
        setUint16,
        setUint8,
        map,
    }
}

module.exports = {
    MemoryMapper,
}

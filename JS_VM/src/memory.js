const createMemory = sizeInBytes => {
    // array buffer receives the amount of storage
    // in bytes (8bits)
    const arrayBuffer = new ArrayBuffer(sizeInBytes);
    const dataView = new DataView(arrayBuffer);
    return dataView;
  };

module.exports = {
    createMemory,
}

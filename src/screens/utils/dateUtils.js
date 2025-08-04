import moment from 'moment';

export const formatDate = (dateString) => {
    const options = {year: 'numeric', month: 'short', day: 'numeric'};
    const date = new Date(dateString); // Convert string to Date object
    return date.toLocaleDateString('en-GB', options); // Format date
};


export const formatDateWithYear = (dateString) => {
    const date = new Date(dateString); // Convert string to Date object
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month (0-based index, so add 1)
    const day = String(date.getDate()).padStart(2, '0'); // Get day
    return `${year}-${month}-${day}`;
};

export const formatDateWithSlashYear = (date) => {
    if (!date) {
        return 'Select Date & Time';
    }

    // Ensure date is a valid Date object
    const parsedDate = moment(date, 'YYYY-MM-DDTHH:mm:ss', true).isValid()
        ? moment(date, 'YYYY-MM-DDTHH:mm:ss').toDate()
        : new Date(date);

    if (!(parsedDate instanceof Date) || isNaN(parsedDate.getTime())) {
        console.warn('Invalid date passed to formatDateWithSlashYear:', date);
        return 'Invalid Date';
    }

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
    const day = String(parsedDate.getDate()).padStart(2, '0');

    return `${month}/${day}/${year}`;
};

export function getErrorMessage(err, fallback) {
    if (!err.response){
        return 'Cannot reach the server. Please try again.'
    }

    const data = err.response.data; 

    if (typeof data === 'string' && data){
        return data;
    }

    if (data?.errors) {
        const first = Object.values(data.errors).flat()[0];
        if (first) return first;
    }

    if (data?.detail) {
        return data.detail;
    }

    return fallback;

}
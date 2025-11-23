
export type UserDTO = {
	id: string;
	createdAt: Date;
	firstName: string;
	lastName: string;
	email: string;
	image: string | null;
	isEmailConfirmed: boolean;
};
